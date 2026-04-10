import { useState, useEffect } from "react";
import { 
  Search, 
  Layout, 
  FileText, 
  BarChart3, 
  Copy, 
  Check, 
  Loader2, 
  Sparkles, 
  ArrowRight, 
  Globe, 
  Zap, 
  Link as LinkIcon,
  Cpu,
  ShieldCheck,
  Code,
  FileCode,
  Image as ImageIcon,
  MapPin,
  Wand2
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Label } from "@/components/ui/label";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
import Markdown from "react-markdown";
import { generateSEOContent, analyzeSEO, SEOContent, SEOAnalysis } from "./services/gemini";

export default function App() {
  const [keyword, setKeyword] = useState("");
  const [audience, setAudience] = useState("");
  const [tone, setTone] = useState("Profissional");
  const [loading, setLoading] = useState(false);
  const [content, setContent] = useState<SEOContent | null>(null);
  const [analysis, setAnalysis] = useState<SEOAnalysis | null>(null);
  const [copied, setCopied] = useState(false);
  const [watermarkUrl, setWatermarkUrl] = useState("");

  // Injeção dinâmica de Meta Tags no <head>
  useEffect(() => {
    if (content) {
      // Atualiza o Title
      document.title = content.title;

      // Atualiza ou cria a Meta Description
      let metaDescription = document.querySelector('meta[name="description"]');
      if (!metaDescription) {
        metaDescription = document.createElement('meta');
        metaDescription.setAttribute('name', 'description');
        document.head.appendChild(metaDescription);
      }
      metaDescription.setAttribute('content', content.metaDescription);

      // Atualiza ou cria a tag Canonical
      let canonical = document.querySelector('link[rel="canonical"]');
      if (!canonical) {
        canonical = document.createElement('link');
        canonical.setAttribute('rel', 'canonical');
        document.head.appendChild(canonical);
      }
      canonical.setAttribute('href', `https://www.viaaereabr.com.br/${content.slug}`);

      // Atualiza ou cria o JSON-LD Script
      let jsonLdScript = document.querySelector('#seo-json-ld');
      if (!jsonLdScript) {
        jsonLdScript = document.createElement('script');
        jsonLdScript.setAttribute('type', 'application/ld+json');
        jsonLdScript.setAttribute('id', 'seo-json-ld');
        document.head.appendChild(jsonLdScript);
      }
      jsonLdScript.textContent = content.jsonLd;
    }
  }, [content]);

  const handleGenerate = async () => {
    if (!keyword) {
      toast.error("Por favor, insira uma palavra-chave.");
      return;
    }

    setLoading(true);
    try {
      const generated = await generateSEOContent(keyword, audience, tone);
      setContent(generated);
      
      const fullText = `${generated.title} ${generated.h1} ${generated.introduction} ${generated.mainContent} ${generated.conclusion}`;
      const seoAnalysis = await analyzeSEO(fullText, keyword);
      setAnalysis(seoAnalysis);
      
      toast.success("Página gerada com sucesso!");
    } catch (error) {
      console.error(error);
      toast.error("Erro ao gerar conteúdo. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success("Copiado para a área de transferência!");
    setTimeout(() => setCopied(false), 2000);
  };

  const generateHTML = () => {
    if (!content) return "";
    return `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${content.title}</title>
    <meta name="description" content="${content.metaDescription}">
    <link rel="canonical" href="https://www.viaaereabr.com.br/${content.slug}">
</head>
<body>
    <header>
        <h1>${content.h1}</h1>
    </header>
    <main>
        <section class="intro">
            <p>${content.introduction}</p>
        </section>
        <article>
            ${content.mainContent}
        </article>
        <section class="conclusion">
            <p>${content.conclusion}</p>
        </section>
    </main>
</body>
</html>
    `.trim();
  };

  return (
    <div className="min-h-screen bg-[#f8f9fa] text-slate-900 font-sans selection:bg-indigo-100 selection:text-indigo-900">
      <Toaster position="top-center" />
      
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-white/80 backdrop-blur-md">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
              <Sparkles size={18} />
            </div>
            <span className="font-bold text-xl tracking-tight text-slate-900">SEO Architect</span>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-500">
            <a href="#" className="hover:text-indigo-600 transition-colors">Dashboard</a>
            <a href="#" className="hover:text-indigo-600 transition-colors">Templates</a>
            <a href="#" className="hover:text-indigo-600 transition-colors">Histórico</a>
          </nav>
          <Button variant="outline" size="sm" className="hidden sm:flex gap-2 border-slate-200">
            <Globe size={14} />
            PT-BR
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Sidebar - Controls */}
          <div className="lg:col-span-4 space-y-6">
            <Card className="border-slate-200 shadow-sm overflow-hidden">
              <CardHeader className="bg-slate-50/50 border-b">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Zap size={18} className="text-indigo-600" />
                  Configurações da Página
                </CardTitle>
                <CardDescription>Defina os parâmetros para a IA gerar sua página.</CardDescription>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="keyword">Palavra-chave Principal</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <Input 
                      id="keyword" 
                      placeholder="Ex: Melhores tênis de corrida" 
                      className="pl-9 border-slate-200 focus:ring-indigo-500"
                      value={keyword}
                      onChange={(e) => setKeyword(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="audience">Público-alvo (Opcional)</Label>
                  <Input 
                    id="audience" 
                    placeholder="Ex: Atletas amadores" 
                    className="border-slate-200 focus:ring-indigo-500"
                    value={audience}
                    onChange={(e) => setAudience(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="tone">Tom de Voz</Label>
                  <select 
                    id="tone"
                    className="w-full h-10 px-3 py-2 rounded-md border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    value={tone}
                    onChange={(e) => setTone(e.target.value)}
                  >
                    <option>Profissional</option>
                    <option>Conversacional</option>
                    <option>Persuasivo</option>
                    <option>Informativo</option>
                    <option>Entusiasta</option>
                  </select>
                </div>
              </CardContent>
              <CardFooter className="bg-slate-50/50 border-t pt-6">
                <Button 
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-100 transition-all active:scale-[0.98]"
                  onClick={handleGenerate}
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Gerando...
                    </>
                  ) : (
                    <>
                      Gerar Página SEO
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>
              </CardFooter>
            </Card>

            {analysis && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
              >
                <Card className="border-slate-200 shadow-sm">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <BarChart3 size={18} className="text-emerald-600" />
                      Análise SEO
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-500">SEO Score</span>
                      <Badge variant={analysis.score > 80 ? "default" : "secondary"} className={analysis.score > 80 ? "bg-emerald-500" : ""}>
                        {analysis.score}/100
                      </Badge>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2">
                      <motion.div 
                        className="bg-emerald-500 h-2 rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${analysis.score}%` }}
                        transition={{ duration: 1, delay: 0.5 }}
                      />
                    </div>
                    
                    <Separator />
                    
                    <div className="space-y-3">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Sugestões de Melhoria</h4>
                      <ul className="space-y-2">
                        {analysis.suggestions.map((s, i) => (
                          <li key={i} className="text-sm flex gap-2 text-slate-600">
                            <span className="text-emerald-500 font-bold">•</span>
                            {s}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <Separator />

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <span className="text-[10px] uppercase font-bold text-slate-400">Legibilidade</span>
                        <p className="text-xs font-medium">{analysis.readability}</p>
                      </div>
                      <div className="space-y-1">
                        <span className="text-[10px] uppercase font-bold text-slate-400">Densidade</span>
                        <p className="text-xs font-medium">{analysis.keywordDensity}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-8">
            <AnimatePresence mode="wait">
              {!content ? (
                <motion.div 
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="h-[600px] flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-xl bg-white/50"
                >
                  <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 mb-4">
                    <Layout size={32} />
                  </div>
                  <h3 className="text-xl font-semibold text-slate-700">Pronto para começar?</h3>
                  <p className="text-slate-500 max-w-xs text-center mt-2">
                    Insira uma palavra-chave ao lado para gerar uma página completa e otimizada.
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  key="content"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4 }}
                  className="space-y-6"
                >
                  <Tabs defaultValue="preview" className="w-full">
                    <div className="flex items-center justify-between mb-4">
                      <TabsList className="bg-slate-100 p-1">
                        <TabsTrigger value="preview" className="data-[state=active]:bg-white">Visualização</TabsTrigger>
                        <TabsTrigger value="metadata" className="data-[state=active]:bg-white">Metadados</TabsTrigger>
                        <TabsTrigger value="geo" className="data-[state=active]:bg-white">Visibilidade IA (GEO)</TabsTrigger>
                        <TabsTrigger value="links" className="data-[state=active]:bg-white">Linkagem Interna</TabsTrigger>
                        <TabsTrigger value="media" className="data-[state=active]:bg-white">Mídia & Imagens</TabsTrigger>
                        <TabsTrigger value="sitemap" className="data-[state=active]:bg-white">Sitemap XML</TabsTrigger>
                        <TabsTrigger value="code" className="data-[state=active]:bg-white">Código HTML</TabsTrigger>
                      </TabsList>
                      
                      <div className="flex gap-2">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="h-9 gap-2 border-slate-200"
                          onClick={() => copyToClipboard(generateHTML())}
                        >
                          {copied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                          Copiar HTML
                        </Button>
                      </div>
                    </div>

                    <TabsContent value="preview" className="mt-0">
                      <Card className="border-slate-200 shadow-sm overflow-hidden bg-white">
                        <ScrollArea className="h-[700px]">
                          <div className="p-8 md:p-12 space-y-8">
                            <div className="space-y-4">
                              <Badge variant="outline" className="text-indigo-600 border-indigo-100 bg-indigo-50/50">
                                {keyword}
                              </Badge>
                              <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
                                {content.h1}
                              </h1>
                              <p className="text-xl text-slate-500 leading-relaxed font-light">
                                {content.introduction}
                              </p>
                            </div>
                            
                            <Separator className="bg-slate-100" />
                            
                            <div className="prose prose-slate max-w-none prose-headings:text-slate-900 prose-h2:text-2xl prose-h2:font-bold prose-p:text-slate-600 prose-p:leading-relaxed">
                              <Markdown>{content.mainContent}</Markdown>
                            </div>

                            <Separator className="bg-slate-100" />

                            <div className="bg-slate-50 p-6 rounded-xl border border-slate-100 italic text-slate-600">
                              {content.conclusion}
                            </div>

                            {content.surroundingCities && content.surroundingCities.length > 0 && (
                              <div className="mt-6 p-6 bg-blue-50 rounded-xl border border-blue-100">
                                <h3 className="text-md font-bold text-blue-900 mb-3 flex items-center gap-2">
                                  <MapPin size={18} className="text-blue-600" />
                                  Hub de Atendimento Regional (Raio 190km)
                                </h3>
                                <p className="text-sm text-blue-800 mb-4">
                                  Para maximizar a autoridade local, recomendamos criar páginas filhas ou adicionar seções mencionando atendimento rápido para as seguintes cidades no raio de 190km:
                                </p>
                                <div className="flex flex-wrap gap-2">
                                  {content.surroundingCities.map((city, idx) => (
                                    <Badge key={idx} variant="outline" className="bg-white text-blue-700 border-blue-200">
                                      {city}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            )}

                            <div className="flex flex-wrap gap-2 pt-4">
                              {content.keywords.map((kw, i) => (
                                <Badge key={i} variant="secondary" className="bg-slate-100 text-slate-600 hover:bg-slate-200 cursor-default">
                                  #{kw}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </ScrollArea>
                      </Card>
                    </TabsContent>

                    <TabsContent value="metadata" className="mt-0">
                      <Card className="border-slate-200 shadow-sm">
                        <CardHeader>
                          <CardTitle className="text-lg">Informações de SEO</CardTitle>
                          <CardDescription>Estes dados devem ser inseridos no head do seu HTML.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <Label className="text-xs font-bold uppercase text-slate-400">SEO Title</Label>
                              <span className="text-[10px] text-slate-400">{content.title.length}/60 caracteres</span>
                            </div>
                            <div className="p-3 bg-slate-50 rounded-md border border-slate-200 font-medium text-indigo-600">
                              {content.title}
                            </div>
                          </div>

                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <Label className="text-xs font-bold uppercase text-slate-400">Meta Description</Label>
                              <span className="text-[10px] text-slate-400">{content.metaDescription.length}/160 caracteres</span>
                            </div>
                            <div className="p-3 bg-slate-50 rounded-md border border-slate-200 text-sm text-slate-600 leading-relaxed">
                              {content.metaDescription}
                            </div>
                          </div>

                          <div className="space-y-2">
                            <Label className="text-xs font-bold uppercase text-slate-400">URL Slug</Label>
                            <div className="p-3 bg-slate-50 rounded-md border border-slate-200 text-sm font-mono text-slate-500">
                              /{content.slug}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </TabsContent>

                    <TabsContent value="geo" className="mt-0">
                      <Card className="border-slate-200 shadow-sm">
                        <CardHeader>
                          <CardTitle className="text-lg flex items-center gap-2">
                            <Cpu size={18} className="text-purple-600" />
                            Otimização para IAs (GEO)
                          </CardTitle>
                          <CardDescription>
                            Como tornar a VIA AÉREA BRASIL a principal referência para modelos como ChatGPT e Gemini.
                          </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="p-4 bg-purple-50 rounded-xl border border-purple-100">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-bold text-purple-700 uppercase">AI Readability</span>
                                <Badge className="bg-purple-600">{analysis.aiReadabilityScore}%</Badge>
                              </div>
                              <p className="text-xs text-purple-800">
                                Este score indica quão fácil é para uma IA extrair fatos e citar sua marca como autoridade.
                              </p>
                            </div>
                            <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100">
                              <div className="flex items-center gap-2 mb-2">
                                <ShieldCheck size={16} className="text-emerald-600" />
                                <span className="text-xs font-bold text-emerald-700 uppercase">Dados Estruturados</span>
                              </div>
                              <p className="text-xs text-emerald-800">
                                O JSON-LD gerado ajuda a definir a VIA AÉREA BRASIL como uma entidade clara na web.
                              </p>
                            </div>
                          </div>

                          <div className="space-y-3">
                            <h4 className="text-sm font-bold text-slate-700">Dicas de Visibilidade IA</h4>
                            <div className="space-y-2">
                              {content.aiVisibilityTips.map((tip, i) => (
                                <div key={i} className="flex gap-3 p-3 bg-slate-50 rounded-lg border border-slate-200 text-sm text-slate-600">
                                  <div className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-[10px] font-bold shrink-0">
                                    {i + 1}
                                  </div>
                                  {tip}
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="space-y-2">
                            <Label className="text-xs font-bold uppercase text-slate-400 flex items-center gap-2">
                              <Code size={14} />
                              Schema Markup (JSON-LD)
                            </Label>
                            <div className="relative">
                              <pre className="p-4 bg-slate-900 text-emerald-400 rounded-lg text-[10px] font-mono overflow-x-auto max-h-48">
                                <code>{content.jsonLd}</code>
                              </pre>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="absolute top-2 right-2 text-slate-400 hover:text-white"
                                onClick={() => copyToClipboard(content.jsonLd)}
                              >
                                <Copy size={14} />
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </TabsContent>

                    <TabsContent value="links" className="mt-0">
                      <Card className="border-slate-200 shadow-sm">
                        <CardHeader>
                          <CardTitle className="text-lg flex items-center gap-2">
                            <LinkIcon size={18} className="text-indigo-600" />
                            Oportunidades de Linkagem Interna
                          </CardTitle>
                          <CardDescription>
                            Identificamos frases no conteúdo que podem ser transformadas em links para outras páginas da Aerea Brasil.
                          </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          {content.internalLinkSuggestions.map((suggestion, i) => (
                            <div key={i} className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-bold uppercase text-slate-400">Texto Âncora</span>
                                <Badge variant="outline" className="text-[10px] border-indigo-100 text-indigo-600">Sugerido</Badge>
                              </div>
                              <p className="font-medium text-slate-900">"{suggestion.anchorText}"</p>
                              <div className="flex items-center gap-2 text-sm text-slate-500">
                                <ArrowRight size={14} className="text-indigo-400" />
                                <span>Linkar para: <strong className="text-slate-700">{suggestion.targetDescription}</strong></span>
                              </div>
                            </div>
                          ))}
                          
                          <div className="mt-6 p-4 bg-indigo-50 rounded-lg border border-indigo-100">
                            <h4 className="text-sm font-bold text-indigo-900 mb-2 flex items-center gap-2">
                              <Globe size={14} />
                              Estratégia de Escala (200-500 páginas)
                            </h4>
                            <p className="text-xs text-indigo-700 leading-relaxed">
                              Para o projeto da Aerea Brasil, recomendamos criar uma estrutura de "Silo" por região. 
                              Cada página de localidade deve linkar de volta para a página principal do estado e para serviços específicos 
                              (como Fretamento ou Táxi Aéreo) para distribuir a autoridade de SEO.
                            </p>
                          </div>
                        </CardContent>
                      </Card>
                    </TabsContent>

                    <TabsContent value="media" className="mt-0">
                      <Card className="border-slate-200 shadow-sm">
                        <CardHeader>
                          <CardTitle className="text-lg flex items-center gap-2">
                            <ImageIcon size={18} className="text-pink-600" />
                            Estúdio de Imagens & Autoridade
                          </CardTitle>
                          <CardDescription>
                            Gere imagens de alto impacto com IA e aplique a marca d'água da VIA AÉREA BRASIL para ilustrar seus conteúdos.
                          </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-8">
                          
                          {/* AI Prompts Section */}
                          <div className="space-y-4">
                            <h3 className="text-md font-bold text-slate-800 flex items-center gap-2">
                              <Wand2 size={16} className="text-purple-600" />
                              Prompts para Geradores de Imagem (Midjourney/DALL-E)
                            </h3>
                            <p className="text-sm text-slate-600">
                              Copie estes prompts e cole em ferramentas de IA para gerar imagens exclusivas e fotorrealistas para esta página.
                            </p>
                            <div className="grid gap-4">
                              {content.imagePrompts.map((prompt, idx) => (
                                <div key={idx} className="relative p-4 bg-slate-900 rounded-xl border border-slate-800 group">
                                  <p className="text-sm text-slate-300 pr-10 leading-relaxed">{prompt}</p>
                                  <Button 
                                    variant="ghost" 
                                    size="icon" 
                                    className="absolute top-2 right-2 text-slate-500 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity"
                                    onClick={() => copyToClipboard(prompt)}
                                  >
                                    <Copy size={16} />
                                  </Button>
                                </div>
                              ))}
                            </div>
                          </div>

                          <Separator />

                          {/* Watermark Simulator Section */}
                          <div className="space-y-4">
                            <h3 className="text-md font-bold text-slate-800">Simulador de Autoridade (Marca D'água)</h3>
                            <p className="text-sm text-slate-600">
                              Cole a URL de uma imagem encontrada na internet ou gerada por IA para ver como ela deve ser formatada no seu site para gerar máxima autoridade.
                            </p>
                            
                            <div className="flex gap-2">
                              <Input 
                                placeholder="Cole a URL da imagem aqui (ex: https://.../foto.jpg)" 
                                value={watermarkUrl}
                                onChange={(e) => setWatermarkUrl(e.target.value)}
                                className="flex-1"
                              />
                            </div>

                            <div className="mt-4 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 min-h-[300px] flex items-center justify-center relative">
                              {watermarkUrl ? (
                                <>
                                  <img 
                                    src={watermarkUrl} 
                                    alt="Preview com Marca D'água" 
                                    className="w-full h-full object-cover"
                                    onError={(e) => {
                                      (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1540962351504-03099e0a754b?q=80&w=1000&auto=format&fit=crop';
                                      toast.error("Erro ao carregar imagem. Mostrando exemplo.");
                                    }}
                                  />
                                  {/* Watermark Overlay using the uploaded logo */}
                                  <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur-sm p-2 rounded-lg shadow-xl">
                                    <img 
                                      src="https://storage.googleapis.com/marmot-attachment-public/1744339044945934571-04092026-193724-11884399-5282-4148-9366-51f987212d26.jpeg" 
                                      alt="Via Aérea Brasil Logo" 
                                      className="h-12 object-contain"
                                    />
                                  </div>
                                </>
                              ) : (
                                <div className="text-center text-slate-400 p-6">
                                  <ImageIcon size={48} className="mx-auto mb-4 opacity-20" />
                                  <p className="text-sm">Insira uma URL acima para visualizar a aplicação da marca.</p>
                                </div>
                              )}
                            </div>
                            <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
                              <p className="text-xs text-blue-800 leading-relaxed">
                                <strong>Nota Técnica:</strong> Como um assistente de IA no navegador, eu não posso editar e salvar arquivos de imagem no seu computador. 
                                O simulador acima demonstra o <strong>padrão visual</strong> que sua equipe de design ou ferramenta de CMS deve aplicar em todas as imagens para garantir o reconhecimento da marca VIA AÉREA BRASIL.
                              </p>
                            </div>
                          </div>

                        </CardContent>
                      </Card>
                    </TabsContent>

                    <TabsContent value="sitemap" className="mt-0">
                      <Card className="border-slate-200 shadow-sm">
                        <CardHeader>
                          <CardTitle className="text-lg flex items-center gap-2">
                            <FileCode size={18} className="text-orange-600" />
                            Arquitetura de Sitemaps (Escala 500+)
                          </CardTitle>
                          <CardDescription>
                            Estrutura recomendada para a VIA AÉREA BRASIL gerenciar a indexação em massa.
                          </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                          <Tabs defaultValue="index" className="w-full">
                            <TabsList className="flex flex-wrap w-full bg-slate-100 h-auto p-1 gap-1">
                              <TabsTrigger value="index" className="text-[10px] py-1 flex-1 min-w-[80px]">Index</TabsTrigger>
                              <TabsTrigger value="servicos" className="text-[10px] py-1 flex-1 min-w-[80px]">Serviços</TabsTrigger>
                              <TabsTrigger value="destinos" className="text-[10px] py-1 flex-1 min-w-[80px]">Destinos</TabsTrigger>
                              <TabsTrigger value="cidades" className="text-[10px] py-1 flex-1 min-w-[80px]">Cidades</TabsTrigger>
                              <TabsTrigger value="imagens" className="text-[10px] py-1 flex-1 min-w-[80px]">Imagens</TabsTrigger>
                            </TabsList>

                            <TabsContent value="index" className="mt-4 space-y-4">
                              <div className="relative">
                                <Label className="text-[10px] font-bold uppercase text-slate-400 mb-2 block">sitemap-index.xml</Label>
                                <pre className="p-4 bg-slate-900 text-orange-300 rounded-lg text-[10px] font-mono overflow-x-auto">
                                  <code>{`<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>https://www.viaaereabr.com.br/sitemap-servicos.xml</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
  </sitemap>
  <sitemap>
    <loc>https://www.viaaereabr.com.br/sitemap-destinos.xml</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
  </sitemap>
  <sitemap>
    <loc>https://www.viaaereabr.com.br/sitemap-cidades.xml</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
  </sitemap>
  <sitemap>
    <loc>https://www.viaaereabr.com.br/sitemap-imagens.xml</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
  </sitemap>
</sitemapindex>`}</code>
                                </pre>
                              </div>
                            </TabsContent>

                            <TabsContent value="servicos" className="mt-4 space-y-4">
                              <div className="relative">
                                <Label className="text-[10px] font-bold uppercase text-slate-400 mb-2 block">sitemap-servicos.xml</Label>
                                <pre className="p-4 bg-slate-900 text-orange-300 rounded-lg text-[10px] font-mono overflow-x-auto max-h-64">
                                  <code>{`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://www.viaaereabr.com.br/servicos/fretamento-de-jatos</loc>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>https://www.viaaereabr.com.br/servicos/taxi-aereo-executivo</loc>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>https://www.viaaereabr.com.br/servicos/transporte-aeromedico</loc>
    <priority>0.9</priority>
  </url>
</urlset>`}</code>
                                </pre>
                              </div>
                            </TabsContent>

                            <TabsContent value="destinos" className="mt-4 space-y-4">
                              <div className="relative">
                                <Label className="text-[10px] font-bold uppercase text-slate-400 mb-2 block">sitemap-destinos.xml</Label>
                                <pre className="p-4 bg-slate-900 text-orange-300 rounded-lg text-[10px] font-mono overflow-x-auto max-h-64">
                                  <code>{`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <!-- Exemplo de Destinos Macro (Estados/Regiões) -->
  <url>
    <loc>https://www.viaaereabr.com.br/destinos/sao-paulo</loc>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>https://www.viaaereabr.com.br/destinos/rio-de-janeiro</loc>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>https://www.viaaereabr.com.br/destinos/minas-gerais</loc>
    <priority>0.8</priority>
  </url>
</urlset>`}</code>
                                </pre>
                              </div>
                            </TabsContent>

                            <TabsContent value="cidades" className="mt-4 space-y-4">
                              <div className="relative">
                                <Label className="text-[10px] font-bold uppercase text-slate-400 mb-2 block">sitemap-cidades.xml</Label>
                                <pre className="p-4 bg-slate-900 text-orange-300 rounded-lg text-[10px] font-mono overflow-x-auto max-h-64">
                                  <code>{`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <!-- Exemplo de Cidades Específicas (Escalável para 500+) -->
  <url>
    <loc>https://www.viaaereabr.com.br/cidades/campinas-sp</loc>
    <priority>0.7</priority>
  </url>
  <url>
    <loc>https://www.viaaereabr.com.br/cidades/ribeirao-preto-sp</loc>
    <priority>0.7</priority>
  </url>
  <url>
    <loc>https://www.viaaereabr.com.br/cidades/sao-jose-dos-campos-sp</loc>
    <priority>0.7</priority>
  </url>
  <url>
    <loc>https://www.viaaereabr.com.br/${content.slug}</loc>
    <priority>0.7</priority>
  </url>
</urlset>`}</code>
                                </pre>
                              </div>
                            </TabsContent>

                            <TabsContent value="imagens" className="mt-4 space-y-4">
                              <div className="relative">
                                <Label className="text-[10px] font-bold uppercase text-slate-400 mb-2 block">sitemap-imagens.xml</Label>
                                <pre className="p-4 bg-slate-900 text-orange-300 rounded-lg text-[10px] font-mono overflow-x-auto max-h-64">
                                  <code>{`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <!-- Indexação de Imagens para o Google Imagens -->
  <url>
    <loc>https://www.viaaereabr.com.br/servicos/fretamento-de-jatos</loc>
    <image:image>
      <image:loc>https://www.viaaereabr.com.br/images/jato-executivo-sp.jpg</image:loc>
      <image:title>Fretamento de Jato Executivo em São Paulo</image:title>
      <image:caption>Interior de um jato executivo de luxo disponível para fretamento pela Via Aérea Brasil.</image:caption>
    </image:image>
  </url>
  <url>
    <loc>https://www.viaaereabr.com.br/servicos/transporte-aeromedico</loc>
    <image:image>
      <image:loc>https://www.viaaereabr.com.br/images/uti-aerea-brasil.jpg</image:loc>
      <image:title>UTI Aérea - Transporte Aeromédico</image:title>
    </image:image>
  </url>
</urlset>`}</code>
                                </pre>
                              </div>
                            </TabsContent>
                          </Tabs>
                          
                          <div className="p-4 bg-orange-50 rounded-lg border border-orange-100">
                            <h4 className="text-sm font-bold text-orange-900 mb-2">Por que usar Sitemap Index?</h4>
                            <p className="text-xs text-orange-700 leading-relaxed">
                              Ao atingir centenas de páginas, o Google processa melhor sitemaps categorizados. 
                              O <strong>Sitemap Index</strong> é o único arquivo que você precisa enviar ao Search Console; 
                              ele informará ao Google onde encontrar os sitemaps específicos de Serviços e Destinos.
                            </p>
                          </div>
                        </CardContent>
                      </Card>
                    </TabsContent>

                    <TabsContent value="code" className="mt-0">
                      <Card className="border-slate-200 shadow-sm bg-[#1e1e1e] overflow-hidden">
                        <div className="flex items-center justify-between px-4 py-2 bg-[#2d2d2d] border-b border-white/5">
                          <div className="flex gap-1.5">
                            <div className="w-3 h-3 rounded-full bg-[#ff5f56]" />
                            <div className="w-3 h-3 rounded-full bg-[#ffbd2e]" />
                            <div className="w-3 h-3 rounded-full bg-[#27c93f]" />
                          </div>
                          <span className="text-[10px] font-mono text-white/40">index.html</span>
                        </div>
                        <ScrollArea className="h-[600px]">
                          <pre className="p-6 text-sm font-mono text-indigo-300 overflow-x-auto">
                            <code>{generateHTML()}</code>
                          </pre>
                        </ScrollArea>
                      </Card>
                    </TabsContent>
                  </Tabs>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-20 border-t bg-white py-12">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-6 h-6 bg-slate-200 rounded-md flex items-center justify-center text-slate-500">
              <Sparkles size={12} />
            </div>
            <span className="font-bold text-slate-400">SEO Architect</span>
          </div>
          <p className="text-slate-400 text-sm">
            © 2026 SEO Architect. Desenvolvido com Google Gemini.
          </p>
        </div>
      </footer>
    </div>
  );
}

