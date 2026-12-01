"""Alternar entre duas formas de ver um dado usa sempre a pílula de src/componentes/alternador.ts."""
import pathlib
import re
import unittest

SRC = pathlib.Path(__file__).resolve().parent.parent / "src"
OUTRO_ALTERNADOR = re.compile(r"""aria-pressed|aria-checked|["']switch["']""")


class AlternadorUnico(unittest.TestCase):
    def test_nenhum_outro_alternador(self):
        achados = [
            p.relative_to(SRC).as_posix()
            for p in SRC.rglob("*.ts")
            if p.name != "alternador.ts" and not p.name.endswith(".test.ts") and OUTRO_ALTERNADOR.search(p.read_text(encoding="utf-8"))
        ]
        self.assertEqual(achados, [])


if __name__ == "__main__":
    unittest.main()
