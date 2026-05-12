#!/bin/bash

# =========================================================
# CONFIGURAÇÕES
# =========================================================

FILE="links_playlist.txt"
OUTPUT_DIR="downloads"
LOG_FILE="logs/download.log"
ARCHIVE_FILE="logs/downloaded.txt"
PARALLEL_JOBS=2

mkdir -p "$OUTPUT_DIR"

# =========================================================
# CORES
# =========================================================

GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[1;35m'
CYAN='\033[0;36m'
GRAY='\033[0;90m'
NC='\033[0m'

# =========================================================
# ARRAYS (somente leitura após init — modificados via arquivo)
# =========================================================

URLS=()
TITLES=()

# Diretórios temporários
LOCK_DIR="/tmp/dl_lock_$$"
STATE_DIR="/tmp/dl_state_$$"

# Arquivo de ETA compartilhado entre processos filhos
ETA_DIR="/tmp/dl_eta_$$"

trap 'tput cnorm; rm -rf "$STATE_DIR" "$LOCK_DIR" "$ETA_DIR"' EXIT

# =========================================================
# DEPENDÊNCIAS
# =========================================================

check_dependencies() {

  command -v yt-dlp >/dev/null || {
    echo -e "${RED}yt-dlp não instalado${NC}"
    exit 1
  }

  command -v ffmpeg >/dev/null || {
    echo -e "${RED}ffmpeg não instalado${NC}"
    exit 1
  }
}

# =========================================================
# CABEÇALHO
# =========================================================

show_header() {

  echo -e "${PURPLE}     \    | _)           "
  echo "    _ \   |  |   _|   -_)"
  echo -e "  _/  _\ _| _| \__| \___|${NC}"
  echo -e "${CYAN} YouTube Music Downloader${NC}"
  echo
}

# =========================================================
# HISTÓRICO
# =========================================================

check_download_history() {

  if [[ -s "$ARCHIVE_FILE" ]]; then

    echo -e "${YELLOW}⚠ Existe um histórico de downloads anteriores.${NC}"

    read -p "Deseja limpar o histórico? (s/N): " resposta

    case "$resposta" in
      [sS]|[sS][iI][mM])
        rm -f "$ARCHIVE_FILE"
        echo -e "${GREEN}✔ Histórico removido.${NC}"
        ;;
      *)
        echo -e "${BLUE}ℹ Mantendo histórico atual.${NC}"
        ;;
    esac

    echo
  fi
}

# =========================================================
# VERIFICA ARQUIVO DE LINKS
# =========================================================

check_log_setup() {

  local log_dir
  log_dir=$(dirname "$LOG_FILE")

  if [[ ! -d "$log_dir" ]]; then
    mkdir -p "$log_dir" || {
      echo -e "${RED}✖ Não foi possível criar o diretório de logs: $log_dir${NC}"
      exit 1
    }
  fi

  if [[ ! -f "$LOG_FILE" ]]; then
    touch "$LOG_FILE" || {
      echo -e "${RED}✖ Não foi possível criar o arquivo de log: $LOG_FILE${NC}"
      exit 1
    }
  fi
}

# =========================================================
# VERIFICA ARQUIVO DE LINKS
# =========================================================

check_links_file() {

  if [[ ! -f "$FILE" ]]; then

    echo -e "${YELLOW}⚠ Arquivo '${FILE}' não encontrado.${NC}"
    echo -e "${BLUE}ℹ Criando arquivo e aguardando links...${NC}"
    echo

    touch "$FILE"

    echo -e "Adicione os links (um por linha). Quando terminar, pressione ${GREEN}ENTER${NC} em uma linha vazia:"
    echo

    while IFS= read -r line; do
      [[ -z "$line" ]] && break
      echo "$line" >> "$FILE"
    done

    echo

    if [[ ! -s "$FILE" ]]; then
      echo -e "${RED}✖ Nenhum link foi adicionado. Encerrando.${NC}"
      exit 1
    fi

    echo -e "${GREEN}✔ Links salvos em '${FILE}'.${NC}"
    echo

  elif [[ ! -s "$FILE" ]]; then

    echo -e "${RED}✖ Arquivo '${FILE}' existe mas está vazio. Adicione links e execute novamente.${NC}"
    exit 1

  fi
}

# =========================================================
# FORMATA TEMPO
# =========================================================

format_elapsed_time() {

  local elapsed=$1
  local minutes=$((elapsed / 60))
  local seconds=$((elapsed % 60))

  printf "%02dm %02ds" "$minutes" "$seconds"
}

# =========================================================
# CALCULA E FORMATA ETA GLOBAL
# Baseado na média de tempo das músicas já concluídas
# e na quantidade de músicas ainda pendentes.
# =========================================================

calculate_eta() {

  local completed=0
  local total_elapsed=0
  local i

  for ((i=0; i<TOTAL; i++)); do
    local elapsed_file="$ETA_DIR/elapsed_$i"
    if [[ -f "$elapsed_file" ]]; then
      local elapsed
      elapsed=$(cat "$elapsed_file" 2>/dev/null)
      if [[ "$elapsed" =~ ^[0-9]+$ ]]; then
        total_elapsed=$((total_elapsed + elapsed))
        ((completed++))
      fi
    fi
  done

  # Sem dados ainda
  if (( completed == 0 )); then
    echo "calculando..."
    return
  fi

  local avg=$(( total_elapsed / completed ))
  local remaining=$(( TOTAL - completed ))

  # Conta músicas em andamento (descontadas do restante)
  local in_progress=0
  for ((i=0; i<TOTAL; i++)); do
    local status
    status=$(cat "$STATE_DIR/status_$i" 2>/dev/null || echo "")
    [[ "$status" == *"%"* ]] && ((in_progress++))
  done

  # Slots livres considerando paralelismo
  local pending_slots=$(( remaining - in_progress ))
  (( pending_slots < 0 )) && pending_slots=0

  # Músicas em andamento completam em ~50% do tempo médio (estimativa)
  local eta_seconds=$(( (pending_slots * avg) / PARALLEL_JOBS + (in_progress * avg / 2) ))

  if (( eta_seconds <= 0 )); then
    echo "finalizando..."
    return
  fi

  format_elapsed_time "$eta_seconds"
}

# =========================================================
# RENDERIZA TELA
# Lê o estado de cada música a partir dos arquivos em STATE_DIR.
# Usa mutex (mkdir atômico) para evitar escrita simultânea na tela.
# =========================================================

render_screen() {

  while ! mkdir "$LOCK_DIR" 2>/dev/null; do sleep 0.05; done

  tput cup 0 0

  show_header

  local i completed=0

  for ((i=0; i<TOTAL; i++)); do

    local status time

    status=$(cat "$STATE_DIR/status_$i" 2>/dev/null || echo "${GRAY}[   ]${NC}")
    time=$(cat "$STATE_DIR/time_$i" 2>/dev/null || echo "")

    printf "\033[K"
    echo -e "$status ${TITLES[$i]} $time"

    [[ "$status" == *"✔"* ]] && ((completed++))
  done

  echo
  printf "\033[K"
  echo -e "${CYAN}Concluídos:${NC} $completed/$TOTAL"

  # Exibe ETA apenas enquanto ainda há downloads em andamento
  if (( completed < TOTAL )); then
    local eta
    eta=$(calculate_eta)
    printf "\033[K"
    echo -e "${CYAN}Tempo estimado:${NC} $eta"
  else
    printf "\033[K"
    echo -e "${GREEN}Concluído!${NC}"
  fi

  rmdir "$LOCK_DIR"
}

# =========================================================
# EXPANDE PLAYLISTS
# =========================================================

expand_urls() {

  while IFS= read -r url || [ -n "$url" ]; do

    [[ -z "$url" || "$url" =~ ^# ]] && continue

    if [[ "$url" == *"list="* ]]; then

      echo -e "${BLUE}▶ Expandindo playlist...${NC}"

      while IFS= read -r playlist_url; do
        URLS+=("$playlist_url")
      done < <(
        yt-dlp --flat-playlist --lazy-playlist --print url "$url" 2>/dev/null
      )

    else
      URLS+=("$url")
    fi

  done < "$FILE"
}

# =========================================================
# CARREGA TÍTULOS (em paralelo)
# =========================================================

load_titles() {

  TOTAL=${#URLS[@]}

  echo -e "${BLUE}▶ Carregando títulos...${NC}"

  local i
  local running=0
  local max_jobs=10

  tmp_dir=$(mktemp -d)

  for ((i=0; i<TOTAL; i++)); do

    TITLES+=("Carregando...")

    (
      title=$(yt-dlp --get-title "${URLS[$i]}" 2>/dev/null | head -n 1)

      [[ -z "$title" ]] && title="Vídeo indisponível"

      echo "$title" > "$tmp_dir/$i"
    ) &

    ((running++))

    # Limita quantidade de processos simultâneos
    if (( running >= max_jobs )); then
      wait -n
      ((running--))
    fi

    printf "\rCarregando títulos: %d/%d" "$((i+1))" "$TOTAL"
  done

  wait

  for ((i=0; i<TOTAL; i++)); do
    TITLES[$i]=$(cat "$tmp_dir/$i")
  done

  rm -rf "$tmp_dir"

  echo
}

# =========================================================
# DOWNLOAD
# Cada chamada roda em background (processo filho).
# Estado é comunicado ao pai via arquivos em STATE_DIR.
# =========================================================

download_music() {

  local index=$1
  local url="${URLS[$index]}"
  local exit_code_file
  exit_code_file=$(mktemp)

  local START_TIME
  START_TIME=$(date +%s)

  local LAST_RENDER=0

  # Progresso via stderr->stdout (yt-dlp escreve progresso em stderr)
  while IFS= read -r line; do

    if [[ $line =~ ^PROG:[[:space:]]*([0-9]+(\.[0-9]+)?)% ]]; then
      local percent_label
      local percent=${BASH_REMATCH[1]%.*}
      percent=${percent:-0}

      if [ "$percent" -eq 100 ]; then
        percent_label="$percent"
      else
        percent_label="${percent}%"
      fi

      CURRENT_TIME=$(date +%s%3N)

      if (( CURRENT_TIME - LAST_RENDER >= 500 )); then
         echo "${YELLOW}[${percent_label}]${NC}" > "$STATE_DIR/status_$index"
        render_screen
        LAST_RENDER=$CURRENT_TIME
      fi
    elif [[ $line == ERROR* ]]; then
      echo "$line" >> "$LOG_FILE"
    fi

  done < <(
    (
      yt-dlp \
        -x \
        --audio-format mp3 \
        --audio-quality 0 \
        --restrict-filenames \
        --ignore-errors \
        --newline \
        --progress \
        --progress-template "PROG:%(progress._percent_str)s" \
        --retries 10 \
        --fragment-retries 10 \
        --download-archive "$ARCHIVE_FILE" \
        --no-playlist \
        -o "$OUTPUT_DIR/%(title)s.%(ext)s" \
        "$url" < /dev/null
      echo "$?" > "$exit_code_file"
    ) 2>&1
  )

  local END_TIME ELAPSED STATUS_CODE
  END_TIME=$(date +%s)
  ELAPSED=$((END_TIME - START_TIME))
  STATUS_CODE=$(cat "$exit_code_file" 2>/dev/null || echo 1)
  rm -f "$exit_code_file"

  if [[ "$STATUS_CODE" -eq 0 ]]; then
    echo "${GREEN}[ ✔ ]${NC}" > "$STATE_DIR/status_$index"
  else
    echo "${RED}[ ✖ ]${NC}" > "$STATE_DIR/status_$index"
  fi

  # Salva tempo real decorrido para cálculo de ETA
  echo "$ELAPSED" > "$ETA_DIR/elapsed_$index"

  echo "${GRAY}$(format_elapsed_time "$ELAPSED")${NC}" > "$STATE_DIR/time_$index"

  render_screen
}

# =========================================================
# INICIALIZAÇÃO
# =========================================================

show_header
check_dependencies
check_log_setup
check_download_history
check_links_file
expand_urls
load_titles

TOTAL=${#URLS[@]}
mkdir -p "$STATE_DIR"
mkdir -p "$ETA_DIR"

# Estado inicial de todas as músicas
for ((i=0; i<TOTAL; i++)); do
  echo "${GRAY}[   ]${NC}" > "$STATE_DIR/status_$i"
done

clear
tput civis
render_screen

# =========================================================
# LOOP PRINCIPAL (downloads em paralelo)
# =========================================================

running=0
pids=()

for ((i=0; i<TOTAL; i++)); do

  download_music "$i" &
  pids+=($!)
  ((running++))

  if (( running >= PARALLEL_JOBS )); then
    wait "${pids[$((i - PARALLEL_JOBS + 1))]}"
    ((running--))
  fi

done

wait

# =========================================================
# FINALIZAÇÃO
# =========================================================

echo
echo -e "${GREEN} Todos os downloads finalizaram.${NC}"
echo
