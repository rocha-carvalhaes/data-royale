"""A tela usa nomes por extenso (por exemplo, "batalhas analisadas"), nunca a abreviação "n = " (skill storyteller)."""
import pathlib
import re
import unittest

SRC = pathlib.Path(__file__).resolve().parent.parent / "src"
ABREVIACAO = re.compile(r"""(?<![A-Za-z0-9_])[nN] = (\{|\$\{|\d)""")


class RotulosPorExtenso(unittest.TestCase):
    def test_sem_abreviacao_de_amostra(self):
        achados = [
            f"{p.relative_to(SRC)}:{i}"
            for p in SRC.rglob("*.ts")
            for i, linha in enumerate(p.read_text(encoding="utf-8").splitlines(), 1)
            if ABREVIACAO.search(linha)
        ]
        self.assertEqual(achados, [])


if __name__ == "__main__":
    unittest.main()
