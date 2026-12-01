"""Contornos dos glifos da Titan One como caminhos SVG, para o logotipo e o ícone não dependerem da fonte."""
import pathlib

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

FONTE = pathlib.Path(__file__).resolve().parent.parent / "public" / "fonts" / "titan-one-400.woff2"
_fonte = TTFont(FONTE)
_glifos = _fonte.getGlyphSet()
_cmap = _fonte.getBestCmap()
_upm = _fonte["head"].unitsPerEm


def avanco(ch: str, tamanho: float) -> float:
    """Largura do caractere (avanço) no tamanho dado."""
    return _glifos[_cmap[ord(ch)]].width * tamanho / _upm


def caminho(ch: str, x: float, y: float, tamanho: float) -> str:
    """Caminho do glifo com a linha de base em (x, y), já invertido para o eixo y do SVG."""
    esc = tamanho / _upm
    pen = SVGPathPen(_glifos, ntos=lambda v: f"{v:.2f}".rstrip("0").rstrip("."))
    _glifos[_cmap[ord(ch)]].draw(TransformPen(pen, (esc, 0, 0, -esc, x, y)))
    return pen.getCommands()
