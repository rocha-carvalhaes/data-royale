"""Barras empilhadas precisam declarar a ordem das categorias (docs/identidade.md)."""
import pathlib
import re
import unittest

COMPONENTES = pathlib.Path(__file__).resolve().parent.parent / "src" / "componentes"
EMPILHADO = re.compile(r"Plot\.(rectY|rectX|barY|barX|areaY|areaX)\(")


class OrdemDoEmpilhamento(unittest.TestCase):
    def test_grafico_empilhado_declara_a_ordem(self):
        graficos = [p for p in COMPONENTES.glob("*.ts") if EMPILHADO.search(p.read_text(encoding="utf-8"))]
        self.assertTrue(graficos, "nenhum gráfico empilhado encontrado: o teste não está olhando o lugar certo")
        for arquivo in graficos:
            with self.subTest(arquivo=arquivo.name):
                texto = arquivo.read_text(encoding="utf-8")
                # Barras que não empilham (uma por item, de 0 até o valor) dizem isso num comentário.
                if "sem empilhamento:" in texto:
                    continue
                self.assertRegex(texto, r"\border: ORDEM_[A-Z_]+")


if __name__ == "__main__":
    unittest.main()
