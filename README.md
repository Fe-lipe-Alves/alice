# YouTube Music Downloader (Bash Edition)

Um automatizador de alta performance desenvolvido em **Bash** para download de músicas e playlists do YouTube. O projeto utiliza o `yt-dlp` para extração de áudio e gerencia downloads simultâneos com uma interface visual dinâmica renderizada diretamente no terminal.

---

## 🚀 Funcionalidades

* **Download Paralelo:** Processa múltiplas músicas simultaneamente através de background jobs do Bash, otimizando o tempo total de download.
* **Expansão Inteligente:** Detecta URLs de playlists e as expande automaticamente para vídeos individuais antes de iniciar o processo.
* **Interface Terminal Nativa:** Utiliza comandos `tput` para renderizar o progresso, tempo decorrido e status (✔/✖) de forma limpa e organizada.
* **Gestão de Histórico:** Mantém um arquivo de log (`downloaded.txt`) para evitar o download duplicado de arquivos já processados.
* **Cálculo de ETA Global:** Fornece uma estimativa de tempo restante baseada na média de velocidade dos downloads já concluídos.
* **Resiliência:** Sistema de retentativas automáticas e limpeza de diretórios temporários via sinais de `trap`.

---

## 🛠️ Pré-requisitos

Para rodar o script, certifique-se de ter as seguintes ferramentas instaladas:

| Ferramenta | Descrição |
| :--- | :--- |
| **yt-dlp** | Motor de download e extração de metadados. |
| **ffmpeg** | Necessário para converter o fluxo de vídeo em MP3 de alta qualidade. |
| **Bash 4.0+** | Interpretador para execução da lógica e controle de processos. |

---

## 📂 Estrutura do Projeto

* `download.sh`: Script principal com a lógica de download e interface.
* `links_playlist.txt`: Arquivo de entrada para as URLs (criado automaticamente se não existir).
* `downloads/`: Diretório de destino para os arquivos MP3.
* `logs/`: Contém o histórico de downloads (`downloaded.txt`) e logs de erro.

---

## 📖 Como Utilizar

1. **Dar permissão de execução:**
   ```bash
   chmod +x download.sh
   ```
2. Executar o programa:
    ```Bash
    ./download.sh
    ```
3. Adicionar Links:

   Se o arquivo `links_playlist.txt` estiver ausente ou vazio, o script iniciará um modo interativo. Basta colar as URLs e pressionar Enter em uma linha vazia para começar.

---

## ⚙️ Configuração

Você pode ajustar o comportamento do script modificando as variáveis no topo do arquivo `download.sh`:

* `PARALLEL_JOBS`: Define o limite de downloads simultâneos (padrão: 2).
* `OUTPUT_DIR`: Define a pasta onde os arquivos MP3 serão salvos.
* `LOG_FILE` e `ARCHIVE_FILE`: Caminhos para os registros de atividades.

---

## 🧠 Detalhes Técnicos (Backend)

O script utiliza um sistema de comunicação por arquivos de estado persistidos em `/tmp/dl_state_$$`.

1. Processos Filhos: Cada instância de download escreve seu progresso (porcentagem, tempo e status) em arquivos específicos. 
2. Processo Pai: A função `render_screen` lê esses arquivos periodicamente e redesenha o terminal, garantindo que a interface seja atualizada em tempo real sem bloquear a execução dos downloads. 
3. Atomicidade: Um sistema de trava (`lock`) baseado em `mkdir` é usado para evitar que múltiplas mensagens tentem escrever no terminal ao mesmo tempo, prevenindo glitches visuais.

---

## 🛡️ Licença

Este projeto é de uso livre para fins educacionais e pessoais. Certifique-se de cumprir os termos de serviço das plataformas de mídia ao utilizá-lo.
