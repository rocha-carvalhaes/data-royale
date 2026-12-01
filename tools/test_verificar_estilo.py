"""Testes da verificação de estilo. Rodar: python3 -m unittest discover -s tools -p 'test_*.py'"""
import pathlib
import sys
import tempfile
import unittest

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import verificar_estilo as v  # noqa: E402

TOKENS = ":root { --cor-texto: #000; --espaco-4: 16px; --texto-corpo-tamanho: 14px; --raio-controle: 8px; }\n"


def rodar(css="", ts="", html="", nome_ts="src/main.ts", excecoes=None, nome_css="src/style.css"):
    with tempfile.TemporaryDirectory() as d:
        raiz = pathlib.Path(d)
        (raiz / "src").mkdir()
        (raiz / "src" / "tokens.css").write_text(TOKENS, encoding="utf-8")
        (raiz / nome_css).write_text(css, encoding="utf-8")
        alvo = raiz / nome_ts
        alvo.parent.mkdir(parents=True, exist_ok=True)
        alvo.write_text(ts, encoding="utf-8")
        (raiz / "index.html").write_text(html, encoding="utf-8")
        if excecoes:
            (raiz / "design").mkdir()
            (raiz / "design" / "estilo-excecoes.json").write_text(excecoes, encoding="utf-8")
        return {a[2] for a in v.verificar(raiz)}


class Testes(unittest.TestCase):
    def test_limpo(self):
        css = "a { color: var(--cor-texto); padding: var(--espaco-4) 0; border-radius: var(--raio-controle); font-size: var(--texto-corpo-tamanho); }"
        self.assertEqual(rodar(css=css), set())

    def test_cor_literal(self):
        for c in ("color: #fff", "background: rgb(1 2 3)", "border: 1px solid red", "fill: hsl(0 0% 0%)"):
            self.assertIn("cor-literal", rodar(css=f"a {{ {c}; }}"), c)

    def test_cor_em_comentario_ou_var_nao_conta(self):
        self.assertEqual(rodar(css="/* color: #fff */ a { color: var(--cor-texto); }"), set())

    def test_tipografia(self):
        for c in ("font-family: Arial", "font-size: 14px", "font-weight: 700", "line-height: 1.5"):
            self.assertIn("tipografia", rodar(css=f"a {{ {c}; }}"), c)

    def test_espaco_e_raio(self):
        self.assertIn("espaco", rodar(css="a { padding: 10px; }"))
        self.assertIn("espaco", rodar(css="a { margin-top: 1rem; }"))
        self.assertIn("espaco", rodar(css="a { gap: 8px; }"))
        self.assertIn("raio", rodar(css="a { border-radius: 4px; }"))
        self.assertEqual(rodar(css="a { margin: 0 auto; padding: 0; }"), set())

    def test_proibido(self):
        for c in ("box-shadow: 0 0 1px var(--cor-texto)", "text-shadow: none", "-webkit-text-stroke: 1px var(--cor-texto)", "filter: drop-shadow(0 0 1px var(--cor-texto))"):
            self.assertIn("proibido", rodar(css=f"a {{ {c}; }}"), c)

    def test_var_inexistente(self):
        self.assertIn("var-inexistente", rodar(css="a { color: var(--cor-inventada); }"))

    def test_inline_e_cor_no_codigo(self):
        self.assertIn("estilo-inline", rodar(html='<p style="color:red">x</p>'))
        self.assertIn("estilo-inline", rodar(ts="el.style.color = 'x';"))
        self.assertIn("cor-literal", rodar(ts="const c = '#ff0000';"))

    def test_elemento_solto(self):
        self.assertIn("elemento-solto", rodar(ts="const h = '<button>ok</button>';"))
        self.assertIn("elemento-solto", rodar(html="<button>ok</button>"))
        self.assertEqual(rodar(ts="const h = '<button>ok</button>';", nome_ts="src/componentes/botao.ts"), set())

    def test_font_face_so_em_fonts_css(self):
        ff = '@font-face { font-family: "X"; font-weight: 400 800; src: url("/f.woff2"); }'
        self.assertEqual(rodar(css=ff, nome_css="src/fonts.css"), set())
        self.assertIn("tipografia", rodar(css=ff))
        self.assertIn("tipografia", rodar(css=ff + " a { font-size: 10px; }", nome_css="src/fonts.css"))

    def test_arquivos_de_teste_ficam_fora(self):
        self.assertEqual(rodar(ts="const c = '#ff0000';", nome_ts="src/x.test.ts"), set())

    def test_excecao_com_motivo(self):
        exc = '{"excecoes": [{"arquivo": "src/style.css", "regra": "espaco", "motivo": "teste"}]}'
        self.assertEqual(rodar(css="a { padding: 10px; }", excecoes=exc), set())
        with self.assertRaises(SystemExit):
            rodar(css="a { padding: 10px; }", excecoes='{"excecoes": [{"arquivo": "src/style.css", "regra": "espaco"}]}')


if __name__ == "__main__":
    unittest.main()
