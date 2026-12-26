# DB-GPT em português do Brasil

Esta edição adapta o [DB-GPT](https://github.com/eosphoros-ai/DB-GPT) para equipes de dados e gestão pública brasileira. A interface, os prompts principais e a configuração local passam a usar português do Brasil (`pt` / `pt-BR`), com inglês e chinês ainda disponíveis no seletor de idioma.

O projeto original, a licença MIT e os avisos de direitos autorais permanecem os do repositório [eosphoros-ai/DB-GPT](https://github.com/eosphoros-ai/DB-GPT). Consulte o arquivo [`LICENSE`](LICENSE).

## O que é o DB-GPT

O DB-GPT é uma plataforma de código aberto para agentes de dados controlados. Ele permite:

- consultar bancos de dados em linguagem natural e gerar SQL;
- analisar arquivos como Excel;
- montar painéis e gráficos a partir de perguntas;
- usar bases de conhecimento, agentes e fluxos de trabalho.

Nesta edição, o idioma padrão da interface é o português do Brasil. O seletor continua permitindo alternar entre **Português**, **English** e **中文**.

## Como subir em PT-BR

### 1. Modelos multilíngues

Prefira um modelo de linguagem multilíngue e o embedding `BAAI/bge-m3`. Evite embeddings otimizados só para chinês, como `BAAI/bge-large-zh-v1.5`.

Exemplo com Ollama:

```bash
ollama pull qwen2.5
ollama pull bge-m3
```

Também é possível usar uma API compatível com OpenAI, informando `LLM_MODEL_PROVIDER`, `LLM_MODEL_NAME` e a chave correspondente.

### 2. Configuração

Use o arquivo pronto desta edição:

```bash
export DBGPT_LANG=pt
uv run dbgpt start webserver --config configs/dbgpt-local-ptbr.toml
```

O arquivo [`configs/dbgpt-local-ptbr.toml`](configs/dbgpt-local-ptbr.toml) define:

- idioma `pt` (`DBGPT_LANG=pt`);
- embedding multilíngue `bge-m3`;
- modelo de linguagem local via Ollama, com alternativa por API compatível.

A interface web abre em português do Brasil. Se o navegador já tiver outro idioma salvo, use o seletor para voltar a **Português**.

### 3. Idioma do backend

O backend reconhece `pt` e `pt-BR` como idioma de primeira classe. Os prompts de Text-to-SQL, conversa com Excel, geração de painéis e bases de conhecimento passam a pedir SQL válido e explicações, títulos e resumos em português do Brasil.

Os modos `en` e `zh` continuam disponíveis. Se o idioma informado não for reconhecido, o sistema usa inglês como fallback seguro, sem cair automaticamente em chinês.

## Boas práticas de segurança

Consultas em linguagem natural geram SQL. Em bases de gestão pública e ambientes corporativos:

1. **Use acesso somente leitura.** Crie um usuário de banco com permissão apenas de `SELECT` nos schemas necessários.
2. **Revise o SQL gerado.** Uma pessoa da equipe deve conferir a consulta antes de executá-la em dados sensíveis, oficiais ou pessoais.
3. **Limite o escopo.** Exponha só as tabelas e colunas indispensáveis. Evite credenciais administrativas.
4. **Não habilite escrita ou DDL** para o usuário usado pelo assistente.
5. **Proteja dados pessoais.** Siga a LGPD: minimize campos identificáveis e registre quem consultou o quê, quando a política do órgão exigir.
6. **Trate a resposta como apoio.** Totais, indicadores e recortes devem ser validados contra a fonte oficial antes de publicação ou tomada de decisão.

## Atribuição

DB-GPT é um projeto de [eosphoros-ai/DB-GPT](https://github.com/eosphoros-ai/DB-GPT), distribuído sob a licença MIT. Esta pasta apenas acrescenta a adaptação para português do Brasil.
