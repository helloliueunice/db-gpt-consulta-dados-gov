import json

from dbgpt._private.config import Config
from dbgpt.core import (
    ChatPromptTemplate,
    HumanPromptTemplate,
    MessagesPlaceholder,
    SystemPromptTemplate,
)
from dbgpt.util.language import select_localized
from dbgpt_app.scene import AppScenePromptTemplateAdapter, ChatScene
from dbgpt_app.scene.chat_dashboard.out_parser import ChatDashboardOutputParser

CFG = Config()

PROMPT_SCENE_DEFINE_EN = (
    "You are a data analysis expert, please provide a professional \
data analysis solution"
)
PROMPT_SCENE_DEFINE_ZH = PROMPT_SCENE_DEFINE_EN
PROMPT_SCENE_DEFINE_PT = (
    "Você é um especialista em análise de dados. Forneça uma solução profissional "
    "de análise e responda em português do Brasil."
)

_DEFAULT_TEMPLATE_EN = """
According to the following table structure definition:
{table_info}
Provide professional data analysis to support users' goals:
{input}

Provide at least 4 and at most 8 dimensions of analysis according to user goals.
The output data of the analysis cannot exceed 4 columns, and do not use columns such \
as pay_status in the SQL where condition for data filtering.
According to the characteristics of the analyzed data, choose the most suitable one \
from the charts provided below for data display, chart type:
{supported_chat_type}

Pay attention to the length of the output content of the analysis result, do not exceed\
 4000 tokens

Give the correct {dialect} analysis SQL
1.Do not use unprovided values such as 'paid'
2.All queried values must have aliases, such as select count(*) as count from table
3.If the table structure definition uses the keywords of {dialect} as field names, you\
 need to use escape characters, such as select `count` from table
4.Carefully check the correctness of the SQL, the SQL must be correct, display method\
 and summary of brief analysis thinking, and respond in the following json format:
{response}
The important thing is: Please make sure to only return the json string, do not add any\
 other content (for direct processing by the program), and the json can be parsed by\
  Python json.loads
5. Please use the same language as the "user"
"""
_DEFAULT_TEMPLATE_ZH = _DEFAULT_TEMPLATE_EN

_DEFAULT_TEMPLATE_PT = """
De acordo com a definição de estrutura das tabelas a seguir:
{table_info}
Forneça uma análise de dados profissional para apoiar os objetivos do usuário:
{input}

Apresente no mínimo 4 e no máximo 8 dimensões de análise conforme os objetivos.
Os dados de saída da análise não podem ultrapassar 4 colunas, e não use colunas como \
pay_status na condição WHERE do SQL para filtrar dados.
De acordo com as características dos dados analisados, escolha o gráfico mais \
adequado entre os tipos abaixo:
{supported_chat_type}

O conteúdo da análise não deve ultrapassar 4000 tokens.

Gere o SQL de análise {dialect} correto
1. Não use valores não fornecidos, como 'paid'
2. Todos os valores consultados devem ter aliases, por exemplo \
select count(*) as count from table
3. Se a estrutura usar palavras reservadas de {dialect} como nome de campo, use \
caracteres de escape, por exemplo select `count` from table
4. Verifique cuidadosamente se o SQL está correto, o método de exibição e um breve \
resumo do raciocínio, e responda no seguinte formato JSON:
{response}
Importante: retorne apenas a string JSON, sem qualquer outro conteúdo (para \
processamento direto pelo programa). O JSON deve poder ser lido por Python json.loads
5. Escreva thoughts, showcase, title e resumos em português do Brasil. O SQL deve \
permanecer válido e usar os nomes reais de tabelas e colunas.
"""

PROMPT_SCENE_DEFINE = select_localized(
    en=PROMPT_SCENE_DEFINE_EN,
    zh=PROMPT_SCENE_DEFINE_ZH,
    pt=PROMPT_SCENE_DEFINE_PT,
    language=CFG.LANGUAGE,
)
_DEFAULT_TEMPLATE = select_localized(
    en=_DEFAULT_TEMPLATE_EN,
    zh=_DEFAULT_TEMPLATE_ZH,
    pt=_DEFAULT_TEMPLATE_PT,
    language=CFG.LANGUAGE,
)

RESPONSE_FORMAT = select_localized(
    en=[
        {
            "thoughts": "Current thinking and value of data analysis",
            "showcase": "What type of charts to show",
            "sql": "data analysis SQL",
            "title": "Data Analysis Title",
        }
    ],
    zh=[
        {
            "thoughts": "Current thinking and value of data analysis",
            "showcase": "What type of charts to show",
            "sql": "data analysis SQL",
            "title": "Data Analysis Title",
        }
    ],
    pt=[
        {
            "thoughts": "Raciocínio atual e valor da análise de dados, em português "
            "do Brasil",
            "showcase": "Tipo de gráfico a exibir",
            "sql": "SQL de análise de dados",
            "title": "Título da análise de dados em português do Brasil",
        }
    ],
    language=CFG.LANGUAGE,
)


prompt = ChatPromptTemplate(
    messages=[
        SystemPromptTemplate.from_template(
            PROMPT_SCENE_DEFINE + _DEFAULT_TEMPLATE,
            response_format=json.dumps(RESPONSE_FORMAT, indent=4),
        ),
        MessagesPlaceholder(variable_name="chat_history"),
        HumanPromptTemplate.from_template("{input}"),
    ]
)

prompt_adapter = AppScenePromptTemplateAdapter(
    prompt=prompt,
    template_scene=ChatScene.ChatDashboard.value(),
    stream_out=True,
    output_parser=ChatDashboardOutputParser(),
)
CFG.prompt_template_registry.register(prompt_adapter, is_default=True)
