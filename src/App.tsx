import { lazy, Suspense, useEffect } from "react";
import { QueryClient, QueryClientProvider, hydrate, dehydrate } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes, useLocation, useParams } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { UserProvider } from "@/contexts/UserContext";
import { useCanonical } from "@/hooks/useCanonical";
import Layout from "@/components/Layout";
import AnalyticsLoader from "@/components/AnalyticsLoader";
import AdminRoute from "./components/admin/AdminRoute";
import { CartProvider } from "./contexts/CartContext";
import CartDrawerSobDemanda from "./components/loja/CartDrawerSobDemanda";
const FloatingWhatsAppCompra = lazy(() => import("./components/compra/FloatingWhatsApp"));


// Legado Wix: /posts/:slug → /blog/:slug
const PostsRedirect = () => {
  const { slug } = useParams<{ slug: string }>();
  return <Navigate to={`/blog/${slug ?? ""}`} replace />;
};

// Endereço longo do terapeuta → forma curta (a que está no sitemap e concentra os cliques)
const TerapeutaRedirect = () => {
  const { slug } = useParams<{ slug: string }>();
  return <Navigate to={`/terapeutas/${slug}`} replace />;
};

import Index from "./pages/Index";
const MinhaRotina = lazy(() => import("./pages/MinhaRotina"));
const MinhaLingua = lazy(() => import("./pages/MinhaLingua"));
const UsarCredito = lazy(() => import("./pages/UsarCredito"));
const Imprimir = lazy(() => import("./pages/Imprimir"));
const LaunchPage = lazy(() => import("./pages/LaunchPage"));
const PreviewLoading = lazy(() => import("./pages/PreviewLoading"));
const TesteDeDosha = lazy(() => import("./pages/TesteDeDosha"));
const MeuDosha = lazy(() => import("./pages/MeuDosha"));
const MeuAcompanhamento = lazy(() => import("./pages/MeuAcompanhamento"));
const FormularioResponder = lazy(() => import("./pages/FormularioResponder"));
const MeuPerfil = lazy(() => import("./pages/MeuPerfil"));
const Biblioteca = lazy(() => import("./pages/Biblioteca"));
const TextosClassicos = lazy(() => import("./pages/TextosClassicos"));
const ClassicosEstante = lazy(() => import("./pages/classicos/Estante"));
const ClassicosObra = lazy(() => import("./pages/classicos/Obra"));
const ClassicosCapitulo = lazy(() => import("./pages/classicos/Capitulo"));
const ClassicosPlantas = lazy(() => import("./pages/classicos/Plantas"));
const ClassicosPlanta = lazy(() => import("./pages/classicos/Planta"));
const ClassicosTema = lazy(() => import("./pages/classicos/Tema"));
const ClassicosRoteiro = lazy(() => import("./pages/classicos/Roteiro"));
const ClassicosPesquisar = lazy(() => import("./pages/classicos/Pesquisar"));
const ClassicosMelhores = lazy(() => import("./pages/classicos/Melhores"));
const CursosVitrine = lazy(() => import("./pages/CursosVitrine"));
const CursoLanding = lazy(() => import("./pages/CursoLanding"));
const CursoEstudar = lazy(() => import("./pages/CursoEstudar"));
const CertificadoCurso = lazy(() => import("./pages/CertificadoCurso"));
const CursoAlimentacao = lazy(() => import("./pages/curso/Alimentacao"));
const CursoFormacao = lazy(() => import("./pages/curso/Formacao"));
const CursoFormacaoLive = lazy(() => import("./pages/curso/FormacaoLive"));
const CursoFormacaoInscricao = lazy(() => import("./pages/curso/FormacaoInscricao"));
const CursoDiagnostico = lazy(() => import("./pages/curso/Diagnostico"));
const CursoRotinas = lazy(() => import("./pages/curso/Rotinas"));
const CursoDravyaGuna = lazy(() => import("./pages/curso/DravyaGuna"));
const TerapeutasDoBrasil = lazy(() => import("./pages/TerapeutasDoBrasil"));
const TerapeutaPerfil = lazy(() => import("./pages/TerapeutaPerfil"));
const TerapeutaAcervoItem = lazy(() => import("./pages/TerapeutaAcervoItem"));
const TerapeutaConvite = lazy(() => import("./pages/TerapeutaConvite"));
const TerapeutaCadastro = lazy(() => import("./pages/TerapeutaCadastro"));
const ConsultaSala = lazy(() => import("./pages/ConsultaSala"));
const ConsultaTreinoPessoa = lazy(() => import("./pages/ConsultaTreinoPessoa"));
const PainelTerapeuta = lazy(() => import("./pages/PainelTerapeuta"));
const AvaliacaoTerapeuta = lazy(() => import("./pages/AvaliacaoTerapeuta"));
const AvaliacaoFolha = lazy(() => import("./pages/AvaliacaoFolha"));
const IndicacoesTerapeuta = lazy(() => import("./pages/IndicacoesTerapeuta"));
const IndicacoesFolha = lazy(() => import("./pages/IndicacoesFolha"));
const PacienteTerapeuta = lazy(() => import("./pages/PacienteTerapeuta"));
const Video = lazy(() => import("./pages/Video"));
const Receita = lazy(() => import("./pages/Receita"));
const Opiniao = lazy(() => import("./pages/Opiniao"));
const DoshaVata = lazy(() => import("./pages/DoshaVata"));
const DoshaPitta = lazy(() => import("./pages/DoshaPitta"));
const DoshaKapha = lazy(() => import("./pages/DoshaKapha"));
const Horarios = lazy(() => import("./pages/Horarios"));
const Auth = lazy(() => import("./pages/Auth"));
const Assinar = lazy(() => import("./pages/Assinar"));
const Akasha = lazy(() => import("./pages/Akasha"));
const PoliticaDePrivacidade = lazy(() => import("./pages/PoliticaDePrivacidade"));
const TermosDeUso = lazy(() => import("./pages/TermosDeUso"));
const PoliticaDeDevolucao = lazy(() => import("./pages/PoliticaDeDevolucao"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Admin = lazy(() => import("./pages/Admin"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const AdminDashboard2 = lazy(() => import("./pages/AdminDashboard2"));
const AdminBlog = lazy(() => import("./pages/AdminBlog"));
const AdminAgenda = lazy(() => import("./pages/AdminAgenda"));
const AdminMensagens = lazy(() => import("./pages/AdminMensagens"));
const Contato = lazy(() => import("./pages/Contato"));
const AdminAkasha = lazy(() => import("./pages/AdminAkasha"));
const AdminTeste = lazy(() => import("./pages/AdminTeste"));
const AdminTesteRegistros = lazy(() => import("./pages/AdminTesteRegistros"));
const AdminRevisoes = lazy(() => import("./pages/AdminRevisoes"));
const AdminLoja = lazy(() => import("./pages/AdminLoja"));
const AdminLojaVendas = lazy(() => import("./pages/AdminLojaVendas"));
const AdminVendasAkasha = lazy(() => import("./pages/AdminVendasAkasha"));
const AdminFinanceiro = lazy(() => import("./pages/AdminFinanceiro"));
const AdminLojaVendaDetalhe = lazy(() => import("./pages/AdminLojaVendaDetalhe"));
const AdminBiblioteca = lazy(() => import("./pages/AdminBiblioteca"));
const AdminTerapeutas = lazy(() => import("./pages/AdminTerapeutas"));
const AdminAula = lazy(() => import("./pages/AdminAula"));
const AdminDevlog = lazy(() => import("./pages/AdminDevlog"));
const AdminRotinas = lazy(() => import("./pages/AdminRotinas"));
const AdminEstoque = lazy(() => import("./pages/AdminEstoque"));
const AdminTags = lazy(() => import("./pages/AdminTags"));
const AdminRedirecionamentos = lazy(() => import("./pages/AdminRedirecionamentos"));
const AdminCupons = lazy(() => import("./pages/AdminCupons"));
const AdminCobranca = lazy(() => import("./pages/AdminCobranca"));
const AdminCertificados = lazy(() => import("./pages/AdminCertificados"));
const AdminAlunos = lazy(() => import("./pages/AdminAlunos"));
const AdminEscola = lazy(() => import("./pages/AdminEscola"));
const AdminAtividades = lazy(() => import("./pages/AdminAtividades"));
const AtividadeImprimir = lazy(() => import("./pages/AtividadeImprimir"));
const AdminCursos = lazy(() => import("./pages/AdminCursos"));
const EscolaHub = lazy(() => import("./pages/escola/EscolaHub"));
const EscolaCurso = lazy(() => import("./pages/escola/EscolaCurso"));
const EscolaAluno = lazy(() => import("./pages/escola/EscolaAluno"));
const EscolaAlunoModulos = lazy(() => import("./pages/escola/EscolaAlunoModulos"));
const EscolaAlunoModulo = lazy(() => import("./pages/escola/EscolaAlunoModulo"));
const EscolaAlunoAula = lazy(() => import("./pages/escola/EscolaAlunoAula"));

const AulaDispatcher = lazy(() => import("./pages/AulaDispatcher"));
const WebinarConfirmado = lazy(() => import("./pages/WebinarConfirmado"));
const AdminWebinars = lazy(() => import("./pages/AdminWebinars"));
const Blog = lazy(() => import("./pages/Blog"));
const BlogArticle = lazy(() => import("./pages/BlogArticle"));
const Metricas = lazy(() => import("./pages/Metricas"));
const Devlog = lazy(() => import("./pages/Devlog"));
const MetricasGraficos = lazy(() => import("./pages/MetricasGraficos"));
const MetricasAkasha = lazy(() => import("./pages/MetricasAkasha"));
const RegistroAkashico = lazy(() => import("./pages/RegistroAkashico"));
const RegistrosAkashikos = lazy(() => import("./pages/RegistrosAkashikos"));
const Samkhya = lazy(() => import("./pages/Samkhya"));
const SamkhyaProduto = lazy(() => import("./pages/SamkhyaProduto"));
const SamkhyaKit = lazy(() => import("./pages/SamkhyaKit"));
const SamkhyaCategoria = lazy(() => import("./pages/SamkhyaCategoria"));
const SamkhyaKits = lazy(() => import("./pages/SamkhyaKits"));
const SamkhyaTodos = lazy(() => import("./pages/SamkhyaTodos"));
const SamkhyaObrigado = lazy(() => import("./pages/SamkhyaObrigado"));
const SamkhyaPedido = lazy(() => import("./pages/SamkhyaPedido"));
const SamkhyaCompras = lazy(() => import("./pages/SamkhyaCompras"));
const Cobranca = lazy(() => import("./pages/Cobranca"));
const Pesquisa = lazy(() => import("./pages/Pesquisa"));
const Revisao = lazy(() => import("./pages/Revisao"));
const AdminBanners = lazy(() => import("./pages/AdminBanners"));
const RpgAdmin = lazy(() => import("./pages/RpgAdmin"));
const AdminRpg = lazy(() => import("./pages/AdminRpg"));
const Rpg = lazy(() => import("./pages/Rpg"));
const AdminMockups = lazy(() => import("./pages/AdminMockups"));
const AdminTarefas = lazy(() => import("./pages/AdminTarefas"));
const AdminEmails = lazy(() => import("./pages/AdminEmails"));
const Detox = lazy(() => import("./pages/Detox"));
const DetoxMapa = lazy(() => import("./pages/DetoxMapa"));
const DetoxInscricao = lazy(() => import("./pages/DetoxInscricao"));
const DetoxObrigado = lazy(() => import("./pages/DetoxObrigado"));
const DetoxKit = lazy(() => import("./pages/DetoxKit"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000,
    },
  },
});

if (typeof window !== "undefined") {
  const estadoAssado = (window as any).__PORTAL_ESTADO_RQ__;
  if (estadoAssado) {
    try {
      hydrate(queryClient, estadoAssado);
    } catch {}
  }
  (window as any).__coletarEstadoRQ = () => JSON.stringify(dehydrate(queryClient));
}

const LayoutOrBare = ({ children }: { children: React.ReactNode }) => {
  const { pathname } = useLocation();
  if (["/detox/inscricao", "/detox/kit"].includes(pathname.replace(/\/$/, ""))) {
    return <>{children}<Suspense fallback={null}><FloatingWhatsAppCompra /></Suspense></>;
  }
  const SEM_MOLDURA = ["/aovivo", "/imprimir", "/detox/inscricao", "/detox/kit"];
  if (pathname.startsWith('/meu-acompanhamento/formulario/')) return <>{children}</>;
  if (pathname.startsWith("/consulta/") || SEM_MOLDURA.includes(pathname) || /^\/painel-terapeuta\/paciente\/[^/]+\/(?:avaliacao|indicacoes)\/[^/]+\/folha\/?$/.test(pathname) || /^\/painel-terapeuta\/paciente\/[^/]+\/(?:avaliacao|indicacoes)\/[^/]+\/?$/.test(pathname) || /^\/cursos\/[^/]+\/imprimir\/[^/]+\/?$/.test(pathname) || /^\/atividade\/[^/]+\/imprimir\/?$/.test(pathname) || /^\/cursos\/[^/]+\/certificado\/?$/.test(pathname)) return <>{children}</>;
  return <Layout>{children}</Layout>;
};

const RouteFallback = () => (
  <div
    className="min-h-screen w-full bg-background flex items-center justify-center"
    aria-busy="true"
    aria-label="Carregando"
  >
    <div className="h-6 w-6 rounded-full border-2 border-muted-foreground/30 border-t-muted-foreground animate-spin" />
  </div>
);

if (typeof window !== "undefined") {
  const preloadPages = () => {
    import("./pages/Samkhya");
    import("./pages/Biblioteca");
    import("./pages/MeuDosha");
    import("./pages/MinhaRotina");
  };

  const shouldPreload = () => {
    const conn = (navigator as any).connection;
    if (!conn) return true;
    if (conn.saveData === true) return false;
    const type = conn.effectiveType;
    if (typeof type === "string") {
      if (type === "3g") return false;
      if (/2g$/i.test(type)) return false;
    }
    return true;
  };

  const schedulePreload = () => {
    if (!shouldPreload()) return;
    setTimeout(preloadPages, 3000);
  };

  if (document.readyState === "complete") {
    schedulePreload();
  } else {
    window.addEventListener("load", schedulePreload, { once: true });
  }
}

const RoutedApp = () => {
  useCanonical();
  return (
    <UserProvider>
      <CartProvider>
      <CartDrawerSobDemanda />
      <LayoutOrBare>
            <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/preview-loading" element={<PreviewLoading />} />
              <Route path="/teste-de-dosha" element={<TesteDeDosha />} />
              <Route path="/detox" element={<Detox />} />
              <Route path="/detox/mapa" element={<DetoxMapa />} />
              <Route path="/detox/inscricao" element={<DetoxInscricao />} />
              <Route path="/detox/obrigado" element={<DetoxObrigado />} />
              <Route path="/detox/kit" element={<DetoxKit />} />
              <Route path="/meu-dosha" element={<MeuDosha />} />
              <Route path="/meu-perfil" element={<MeuPerfil />} />
              <Route path="/meu-acompanhamento" element={<MeuAcompanhamento />} />
              <Route path="/meu-acompanhamento/formulario/:envio" element={<FormularioResponder />} />
              <Route path="/minha-rotina" element={<MinhaRotina />} />
              <Route path="/minha-lingua" element={<MinhaLingua />} />
              <Route path="/usar-credito" element={<UsarCredito />} />
              <Route path="/imprimir" element={<Imprimir />} />
              <Route path="/biblioteca" element={<Biblioteca />} />
              <Route path="/textos-classicos" element={<TextosClassicos />} />
              <Route path="/textos-classicos/estante" element={<ClassicosEstante />} />
              <Route path="/textos-classicos/roteiro" element={<ClassicosRoteiro />} />
              <Route path="/textos-classicos/pesquisar" element={<ClassicosPesquisar />} />
              <Route path="/textos-classicos/melhores" element={<ClassicosMelhores />} />
              <Route path="/textos-classicos/plantas" element={<ClassicosPlantas />} />
              <Route path="/textos-classicos/plantas/:chave" element={<ClassicosPlanta />} />
              <Route path="/textos-classicos/tema/:tema" element={<ClassicosTema />} />
              <Route path="/textos-classicos/:obra" element={<ClassicosObra />} />
              <Route path="/textos-classicos/:obra/*" element={<ClassicosCapitulo />} />
              <Route path="/cursos" element={<CursosVitrine />} />
              <Route path="/cursos/detox-da-primavera" element={<Navigate to="/detox/inscricao" replace />} />
              <Route path="/cursos/:slug" element={<CursoLanding />} />
              <Route path="/cursos/:slug/estudar" element={<CursoEstudar />} />
              <Route path="/cursos/:slug/estudar/:aula" element={<CursoEstudar />} />
              <Route path="/cursos/:slug/imprimir/:aula" element={<CursoEstudar impressao />} />
              <Route path="/cursos/:slug/certificado" element={<CertificadoCurso />} />
              <Route path="/curso/alimentacao" element={<CursoAlimentacao />} />
              <Route path="/curso/formacao" element={<CursoFormacao />} />
              <Route path="/curso/formacao/inscricao" element={<CursoFormacaoInscricao />} />
              <Route path="/curso/formacao/live" element={<CursoFormacaoLive />} />
              <Route path="/curso/diagnostico" element={<CursoDiagnostico />} />
              <Route path="/cursos/rotinas" element={<Navigate to="/curso/rotinas" replace />} />
              <Route path="/curso/rotinas" element={<CursoRotinas />} />
              <Route path="/curso/dravya-guna" element={<CursoDravyaGuna />} />
              <Route path="/terapeutas-do-brasil" element={<TerapeutasDoBrasil />} />
              <Route path="/terapeutas-do-brasil/cadastro" element={<TerapeutaCadastro />} />
              <Route path="/terapeutas-do-brasil/:slug" element={<TerapeutaRedirect />} />
              <Route path="/terapeutas/:slug" element={<TerapeutaPerfil />} />
              <Route path="/terapeutas/:slug/acervo/:item" element={<TerapeutaAcervoItem />} />
              <Route path="/terapeutas/:slug/convite" element={<TerapeutaConvite />} />
              <Route path="/consulta/treino/pessoa" element={<ConsultaTreinoPessoa />} />
              <Route path="/consulta/:id" element={<ConsultaSala />} />
              <Route path="/painel-terapeuta" element={<PainelTerapeuta />} />
              <Route path="/painel-terapeuta/paciente/:id" element={<PacienteTerapeuta />} />
              <Route path="/painel-terapeuta/paciente/:id/avaliacao/:avaliacaoId" element={<AvaliacaoTerapeuta />} />
              <Route path="/painel-terapeuta/paciente/:id/avaliacao/:avaliacaoId/folha" element={<AvaliacaoFolha />} />
              <Route path="/painel-terapeuta/paciente/:id/indicacoes/:folhaId" element={<IndicacoesTerapeuta />} />
              <Route path="/painel-terapeuta/paciente/:id/indicacoes/:folhaId/folha" element={<IndicacoesFolha />} />
              <Route path="/akasha" element={<Akasha />} />
              <Route path="/video/:slug" element={<Video />} />
              <Route path="/receita/:slug" element={<Receita />} />
              <Route path="/opiniao" element={<Opiniao />} />
              <Route path="/opiniao/:slug" element={<Opiniao />} />
              <Route path="/posts/:slug" element={<PostsRedirect />} />
              <Route path="/artigos" element={<Navigate to="/blog" replace />} />

              {/* Vata */}
              <Route path="/biblioteca/vata" element={<DoshaVata />} />
              <Route path="/biblioteca/vata/horarios" element={<DoshaVata defaultTab="horarios" />} />
              <Route path="/biblioteca/vata/alimentacao" element={<DoshaVata defaultTab="alimentacao" />} />
              <Route path="/biblioteca/vata/alquimia" element={<DoshaVata defaultTab="remedios" />} />
              <Route path="/biblioteca/vata/remedios" element={<DoshaVata defaultTab="remedios" />} />
              <Route path="/biblioteca/vata/videos" element={<DoshaVata defaultTab="videos" />} />
              <Route path="/biblioteca/vata/avancado" element={<DoshaVata defaultTab="avancado" />} />
              {/* Legacy redirect */}
              <Route path="/biblioteca/vata/adoecimento" element={<DoshaVata defaultTab="avancado" />} />

              {/* Pitta */}
              <Route path="/biblioteca/pitta" element={<DoshaPitta />} />
              <Route path="/biblioteca/pitta/horarios" element={<DoshaPitta defaultTab="horarios" />} />
              <Route path="/biblioteca/pitta/alimentacao" element={<DoshaPitta defaultTab="alimentacao" />} />
              <Route path="/biblioteca/pitta/alquimia" element={<DoshaPitta defaultTab="remedios" />} />
              <Route path="/biblioteca/pitta/remedios" element={<DoshaPitta defaultTab="remedios" />} />
              <Route path="/biblioteca/pitta/videos" element={<DoshaPitta defaultTab="videos" />} />
              <Route path="/biblioteca/pitta/avancado" element={<DoshaPitta defaultTab="avancado" />} />
              <Route path="/biblioteca/pitta/adoecimento" element={<DoshaPitta defaultTab="avancado" />} />

              {/* Kapha */}
              <Route path="/biblioteca/kapha" element={<DoshaKapha />} />
              <Route path="/biblioteca/kapha/horarios" element={<DoshaKapha defaultTab="horarios" />} />
              <Route path="/biblioteca/kapha/alimentacao" element={<DoshaKapha defaultTab="alimentacao" />} />
              <Route path="/biblioteca/kapha/alquimia" element={<DoshaKapha defaultTab="remedios" />} />
              <Route path="/biblioteca/kapha/remedios" element={<DoshaKapha defaultTab="remedios" />} />
              <Route path="/biblioteca/kapha/videos" element={<DoshaKapha defaultTab="videos" />} />
              <Route path="/biblioteca/kapha/avancado" element={<DoshaKapha defaultTab="avancado" />} />
              <Route path="/biblioteca/kapha/adoecimento" element={<DoshaKapha defaultTab="avancado" />} />

              <Route path="/biblioteca/horarios" element={<Horarios />} />
              <Route path="/blog" element={<Blog />} />
              <Route path="/blog/:slug" element={<BlogArticle />} />
              <Route path="/devlog" element={<Devlog />} />
              <Route path="/metricas" element={<Metricas />} />
              <Route path="/metricas/graficos" element={<MetricasGraficos />} />
              <Route path="/metricas/akasha" element={<MetricasAkasha />} />
              <Route path="/registros" element={<RegistrosAkashikos />} />
              <Route path="/registros/:id" element={<RegistroAkashico />} />
              <Route path="/registros-akashikos" element={<RegistrosAkashikos />} />
              <Route path="/registros-akashikos/:slug" element={<RegistroAkashico />} />
              <Route path="/entrar" element={<Auth />} />
              <Route path="/assinar" element={<Assinar />} />
              <Route path="/politica-de-privacidade" element={<PoliticaDePrivacidade />} />
              <Route path="/termos-de-uso" element={<TermosDeUso />} />
              <Route path="/politica-de-devolucao" element={<PoliticaDeDevolucao />} />
              <Route path="/contato" element={<Contato />} />
              <Route path="/admin/mensagens" element={<AdminRoute><AdminMensagens /></AdminRoute>} />
              <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
              <Route path="/admin/dashboard-2" element={<AdminRoute><AdminDashboard2 /></AdminRoute>} />
              <Route path="/admin/agenda" element={<AdminRoute><AdminAgenda /></AdminRoute>} />
              <Route path="/admin/imagens" element={<AdminRoute><Admin /></AdminRoute>} />
              <Route path="/admin/blog" element={<AdminRoute><AdminBlog /></AdminRoute>} />
              <Route path="/admin/akasha" element={<AdminRoute><AdminAkasha /></AdminRoute>} />
              <Route path="/admin/teste" element={<AdminRoute><AdminTeste /></AdminRoute>} />
              <Route path="/admin/teste/registros" element={<AdminRoute><AdminTesteRegistros /></AdminRoute>} />
              <Route path="/admin/revisoes" element={<AdminRoute><AdminRevisoes /></AdminRoute>} />
              <Route path="/admin/loja" element={<AdminRoute><AdminLoja /></AdminRoute>} />
              <Route path="/admin/loja/vendas" element={<AdminRoute><AdminLojaVendas /></AdminRoute>} />
              <Route path="/admin/vendas/akasha" element={<AdminRoute><AdminVendasAkasha /></AdminRoute>} />
              <Route path="/admin/financeiro" element={<AdminRoute><AdminFinanceiro /></AdminRoute>} />
              <Route path="/admin/loja/vendas/:id" element={<AdminRoute><AdminLojaVendaDetalhe /></AdminRoute>} />
              <Route path="/admin/biblioteca" element={<AdminRoute><AdminBiblioteca /></AdminRoute>} />
              <Route path="/admin/terapeutas" element={<AdminRoute><AdminTerapeutas /></AdminRoute>} />
              <Route path="/admin/aula" element={<AdminRoute><AdminAula /></AdminRoute>} />
              <Route path="/admin/devlog" element={<AdminRoute><AdminDevlog /></AdminRoute>} />
              <Route path="/admin/rotinas" element={<AdminRoute><AdminRotinas /></AdminRoute>} />
              <Route path="/admin/estoque" element={<AdminRoute><AdminEstoque /></AdminRoute>} />
              <Route path="/admin/tags" element={<AdminRoute><AdminTags /></AdminRoute>} />
              <Route path="/admin/redirecionamentos" element={<AdminRoute><AdminRedirecionamentos /></AdminRoute>} />
              <Route path="/admin/cupons" element={<AdminRoute><AdminCupons /></AdminRoute>} />
              <Route path="/admin/cobranca" element={<AdminRoute><AdminCobranca /></AdminRoute>} />
              <Route path="/admin/certificados" element={<AdminRoute><AdminCertificados /></AdminRoute>} />
              <Route path="/admin/alunos" element={<AdminRoute><AdminAlunos /></AdminRoute>} />
              <Route path="/admin/escola" element={<AdminRoute><AdminEscola /></AdminRoute>} />
              <Route path="/admin/atividades" element={<AdminRoute><AdminAtividades /></AdminRoute>} />
              <Route path="/atividade/:id/imprimir" element={<AtividadeImprimir />} />
              <Route path="/admin/tarefas" element={<AdminRoute><AdminTarefas /></AdminRoute>} />
              <Route path="/admin/emails" element={<AdminRoute><AdminEmails /></AdminRoute>} />
              <Route path="/admin/cursos" element={<AdminRoute><AdminCursos /></AdminRoute>} />

              {/* Área do Aluno da Formação (rota escondida) */}
              <Route path="/escola" element={<EscolaHub />} />
              <Route path="/escola/curso/:slug" element={<EscolaCurso />} />
              <Route path="/escola/aluno" element={<EscolaAluno />} />
              <Route path="/escola/aluno/modulos" element={<EscolaAlunoModulos />} />
              <Route path="/escola/aluno/modulo/:slug" element={<EscolaAlunoModulo />} />
              <Route path="/escola/aluno/aula/:id" element={<EscolaAlunoAula />} />

              <Route path="/admin/banners" element={<AdminRoute><AdminBanners /></AdminRoute>} />
              <Route path="/admin/mockups" element={<AdminRoute><AdminMockups /></AdminRoute>} />
              <Route path="/admin/rpg" element={<AdminRoute><AdminRpg /></AdminRoute>} />

              {/* Aulas ao vivo + webinars (CMS) */}
              <Route path="/aula/:slug/confirmado" element={<WebinarConfirmado />} />
              <Route path="/aula/:slug" element={<AulaDispatcher />} />
              <Route path="/aula-secreta" element={<Navigate to="/aula/aula-secreta-alimentacao" replace />} />
              <Route path="/aovivo" element={<Navigate to="/aula/aovivo" replace />} />
              <Route path="/admin/webinars" element={<AdminRoute><AdminWebinars /></AdminRoute>} />

              {/* Loja Samkhya */}
              <Route path="/samkhya" element={<Samkhya />} />
              <Route path="/samkhya/produto" element={<Navigate to="/samkhya/todos" replace />} />
              <Route path="/samkhya/produto/:slug" element={<SamkhyaProduto />} />
              <Route path="/samkhya/kits" element={<SamkhyaKits />} />
              <Route path="/samkhya/kits/:slug" element={<SamkhyaKit />} />
              <Route path="/samkhya/todos" element={<SamkhyaTodos />} />
              <Route path="/samkhya/categoria" element={<Navigate to="/samkhya" replace />} />
              <Route path="/samkhya/categoria/:slug" element={<SamkhyaCategoria />} />
              <Route path="/samkhya/obrigado" element={<SamkhyaObrigado />} />
              <Route path="/samkhya/pedido/:session_id" element={<SamkhyaPedido />} />
              <Route path="/samkhya/compras" element={<SamkhyaCompras />} />
              <Route path="/cobranca/:id" element={<Cobranca />} />

              <Route path="/pesquisa" element={<Pesquisa />} />
              <Route path="/revisao" element={<Revisao />} />

              {/* RPG admin (somente leitura) */}
              <Route path="/rpg" element={<Rpg />} />
              <Route path="/rpg/lobby/:code" element={<Rpg />} />
              <Route path="/rpg/admin" element={<AdminRoute><RpgAdmin /></AdminRoute>} />

              <Route path="*" element={<NotFound />} />
            </Routes>
            </Suspense>
      </LayoutOrBare>
      </CartProvider>
    </UserProvider>
  );
};

const App = () => {
  useEffect(() => {
    const el = document.getElementById("boot-shell");
    if (!el) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      el.remove();
      return;
    }
    el.style.transition = "opacity 150ms";
    el.style.opacity = "0";
    setTimeout(() => el.remove(), 200);
  }, []);

  return (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <RoutedApp />
          <AnalyticsLoader />
        </BrowserRouter>
      </QueryClientProvider>
    </HelmetProvider>
  );
};


export default App;
