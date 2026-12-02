"""Alternar entre duas formas de ver um dado usa sempre a pílula de src/componentes/alternador.ts.

A estrela de fixar (botao-estrela.ts) é outro papel: uma ação sobre um item, não duas formas de ver o dado."""
import pathlib
import re
import unittest

SRC = pathlib.Path(__file__).resolve().parent.parent / "src"
OUTROS_PAPEIS = {"alternador.ts", "botao-estrela.ts"}
OUTRO_ALTERNADOR = re.compile(r"""aria-pressed|aria-checked|["']switch["']""")


class AlternadorUnico(unittest.TestCase):
    def test_nenhum_outro_alternador(self):
        achados = [
            p.relative_to(SRC).as_posix()
            for p in SRC.rglob("*.ts")
            if p.name not in OUTROS_PAPEIS and not p.name.endswith(".test.ts") and OUTRO_ALTERNADOR.search(p.read_text(encoding="utf-8"))
        ]
        self.assertEqual(achados, [])


if __name__ == "__main__":
    unittest.main()
