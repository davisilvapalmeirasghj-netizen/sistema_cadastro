# Publicacao Segura no GitHub

Antes de publicar este ERP em repositorio publico, siga este checklist.

## Obrigatorio Antes do Commit

```bash
npm run check
npm run security:scan
git status --short
```

Confirme que estes itens nao aparecem no Git:

- `.env`
- `data/`
- arquivos `.sqlite`, `.db`, `.dump` ou `.bak`
- scripts em `database/local/`
- dados reais de clientes, fornecedores, usuarios ou pedidos
- senhas, hashes de senha, tokens ou chaves privadas

## Fluxo de Branch

```bash
git checkout -b feature/erp-mvp
git add .
git status --short
git commit -m "feat: add secure erp mvp"
git push -u origin feature/erp-mvp
```

Depois, abra um Pull Request no GitHub e faca o merge para a branch principal somente apos revisar os arquivos alterados.

## Dados de Ambiente

Cada pessoa ou servidor deve criar seu proprio `.env` a partir de `.env.example`.

O arquivo `.env` nunca deve ser enviado ao GitHub.
