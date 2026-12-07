"""
Gera o arquivo dados/planilha.js a partir da planilha do Google Drive.

Como usar (no terminal do VS Code, dentro da pasta do projeto):

    1. No Google Sheets: Arquivo > Fazer download > Microsoft Excel (.xlsx)
    2. Salve o arquivo em ferramentas/fontes/Lista_Final_Universidades_Gustavo.xlsx
    3. pip install openpyxl
    4. python ferramentas/gerar_planilha.py

O script lê TODAS as abas da planilha (0 a 9) e mais o arquivo
ferramentas/fontes/minhas_inscricoes.json, e escreve dados/planilha.js.
O site lê esse arquivo e monta as telas sozinho.

Os dados que eu (ou você) escrevemos à mão — prazos com data, requisitos de
inglês, links oficiais — ficam em dados/curadoria.js e NÃO são apagados
quando você roda este script.
"""

import datetime
import json
import math
import sys
from pathlib import Path

try:
    import openpyxl
except ImportError:  # pragma: no cover - mensagem amigável
    sys.exit("Falta a biblioteca openpyxl. Rode: pip install openpyxl")

RAIZ = Path(__file__).resolve().parent.parent
PLANILHA = RAIZ / "ferramentas" / "fontes" / "Lista_Final_Universidades_Gustavo.xlsx"
INSCRICOES = RAIZ / "ferramentas" / "fontes" / "minhas_inscricoes.json"
SAIDA = RAIZ / "dados" / "planilha.js"


def limpar(valor):
    """Converte o valor da célula para algo que vira JSON bonito."""
    if valor is None:
        return ""
    if isinstance(valor, float):
        if math.isnan(valor):
            return ""
        if abs(valor - round(valor)) < 1e-9:
            return int(round(valor))
        return round(valor, 2)
    if isinstance(valor, (datetime.date, datetime.datetime)):
        return valor.strftime("%d/%m/%Y")
    if isinstance(valor, str):
        return valor.strip()
    return valor


def ler_aba(ws):
    linhas = []
    for linha in ws.iter_rows(values_only=True):
        linhas.append([limpar(v) for v in linha])
    # tira linhas vazias do fim
    while linhas and all(v == "" for v in linhas[-1]):
        linhas.pop()
    # tira colunas vazias da direita
    largura = 0
    for linha in linhas:
        for i, v in enumerate(linha):
            if v != "":
                largura = max(largura, i + 1)
    return [linha[:largura] for linha in linhas]


def main():
    if not PLANILHA.exists():
        sys.exit(f"Não achei a planilha em {PLANILHA}")

    livro = openpyxl.load_workbook(PLANILHA, data_only=True)
    abas = {}
    ordem = []
    for ws in livro.worksheets:
        abas[ws.title] = ler_aba(ws)
        ordem.append(ws.title)

    if INSCRICOES.exists():
        inscricoes = json.loads(INSCRICOES.read_text(encoding="utf-8"))
        nome = "Minhas inscrições"
        abas[nome] = inscricoes["linhas"]
        ordem.append(nome)

    pacote = {
        "geradoEm": datetime.date.today().isoformat(),
        "arquivo": PLANILHA.name,
        "ordem": ordem,
        "abas": abas,
    }

    # Uma linha da planilha por linha do arquivo: fica fácil de ler no VS Code.
    partes = []
    for nome in ordem:
        linhas = ",\n".join(
            "      " + json.dumps(linha, ensure_ascii=False) for linha in abas[nome]
        )
        partes.append(f"    {json.dumps(nome, ensure_ascii=False)}: [\n{linhas}\n    ]")
    corpo_abas = ",\n".join(partes)
    texto = (
        "// ARQUIVO GERADO AUTOMATICAMENTE por ferramentas/gerar_planilha.py\n"
        "// Não edite à mão: mude a planilha no Google Sheets e rode o script de novo.\n"
        "window.PLANILHA = {\n"
        f"  \"geradoEm\": {json.dumps(pacote['geradoEm'])},\n"
        f"  \"arquivo\": {json.dumps(pacote['arquivo'], ensure_ascii=False)},\n"
        f"  \"ordem\": {json.dumps(ordem, ensure_ascii=False)},\n"
        "  \"abas\": {\n"
        f"{corpo_abas}\n"
        "  }\n"
        "};\n"
    )
    SAIDA.write_text(texto, encoding="utf-8")
    total = sum(len(v) for v in abas.values())
    print(f"OK: {len(abas)} abas, {total} linhas -> {SAIDA.relative_to(RAIZ)}")


if __name__ == "__main__":
    main()
