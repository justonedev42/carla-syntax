# Carla Ecosystem — Extensão Zed

Extensão unificada para o editor **Zed** com suporte a:

- **Carla** (`.crl`)
- **Sake** (`Sake`, `.sake`) — sistema de build do Samar

## Como instalar como Dev Extension no Zed

1. Execute o script de build na raiz do `carla-syntax` para garantir que as gramáticas e queries estão atualizadas:
   ```bash
   ./scripts/build.sh
   ```
2. Abra o **Zed**.
3. Pressione `Ctrl+Shift+P` (ou `Cmd+Shift+P`) e execute `zed: extensions`.
4. Clique em **Install Dev Extension**.
5. Selecione o diretório `carla-syntax/editors/zed`.

> **Nota:** o `extension.toml` aponta para as gramáticas locais via `file:///`. Antes de publicar a extensão oficialmente no registro do Zed, substitua os campos `repository` e `rev` pelos URLs Git públicos e commits correspondentes.
