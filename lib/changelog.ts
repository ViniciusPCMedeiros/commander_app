/**
 * Notas de versão do Mesão. A primeira entrada é a versão atual (mostrada no
 * rodapé e no menu). Ao lançar uma versão: adicione a entrada no topo e
 * atualize "version" no package.json para o mesmo número.
 */

export type ChangeKind = "novo" | "melhoria" | "correcao";

export interface Release {
  version: string;
  /** Quando a versão foi ao ar (ISO com fuso): ordena o histórico do grupo. */
  date: string;
  title: string;
  changes: { kind: ChangeKind; text: string }[];
}

export const CHANGELOG: Release[] = [
  {
    version: "1.5.0",
    date: "2026-12-11T20:00:00-03:00",
    title: "Contratos e Rei da Mesa",
    changes: [
      {
        kind: "novo",
        text: "Contratos semanais: toda segunda saem desafios novos na página Temporada (ex.: causar 100 de dano numa partida). Pegue os que quiser tentar (vários podem pegar o mesmo) e, quando cumprir, reivindique na partida: vale com o “aprovo” de 2 admins ou do root, e só o primeiro leva os pontos — comum +1, raro +2, mítico +3. Os contratos mudam toda semana: os que ninguém cumpriu expiram.",
      },
      {
        kind: "novo",
        text: "Rei da Mesa: o líder da temporada ganha a coroa no perfil e no ranking. Em cada mesa, ela fica com o mais bem colocado presente, e quem eliminar o Rei ganha +2 (Regicídio), mesmo sem vencer.",
      },
      {
        kind: "novo",
        text: "Regicídio e contratos contam só no ranking da temporada (e decidem a Coroa e o pódio); o ranking geral continua só com as partidas. O card da partida mostra quem era o Rei, o Regicídio e os contratos cumpridos.",
      },
      {
        kind: "novo",
        text: "Perfil: card de Cores mostra em quantas partidas cada cor estava no deck, e as cores acima de 50% formam a identidade do jogador (ex.: Simic, Jund, Cinco cores; Incolor quando os decks sem cor passam de 50% e nenhuma cor passa). A identidade também aparece ao lado do nome no ranking.",
      },
      {
        kind: "novo",
        text: "Admin → Contratos: fila de reivindicações para aprovar ou recusar (ninguém aprova a própria) e, para o root, o catálogo de desafios e os contratos em jogo.",
      },
      {
        kind: "novo",
        text: "Contratos também dão XP de Nível: +20 (comum), +40 (raro) ou +60 (mítico) por contrato cumprido e aprovado. O card Nível do perfil mostra quanto veio deles.",
      },
    ],
  },
  {
    version: "1.4.3",
    date: "2026-12-08T10:31:00-03:00",
    title: "Lista base das temporadas editável",
    changes: [
      {
        kind: "novo",
        text: "Admin → Temporadas: o root pode remover qualquer conquista base (inclusive as que vêm de fábrica) e restaurá-las depois. Vale a partir da próxima temporada lançada; as já lançadas continuam com a lista de quando foram lançadas.",
      },
      {
        kind: "melhoria",
        text: "Pódio e Hat-trick saíram da lista base das temporadas.",
      },
    ],
  },
  {
    version: "1.4.2",
    date: "2026-12-07T11:17:00-03:00",
    title: "Ajuste de conquistas e faixas",
    changes: [
      {
        kind: "melhoria",
        text: "Mesa limpa (mítica) agora exige mesa de 5 ou mais jogadores: na de 4, quem vence costuma eliminar todo mundo, e metade das partidas virava mesa limpa. Quem já tem a conquista continua com ela.",
      },
      {
        kind: "melhoria",
        text: "Massacre (eliminar 3 na mesma partida) passa de rara para incomum e vale 25 XP em vez de 50.",
      },
      {
        kind: "melhoria",
        text: "Duas conquistas secretas recalibradas para o ritmo do grupo: uma ficou um pouco mais difícil e outra, que só saía em evento, ficou alcançável numa noite boa de jogo.",
      },
      {
        kind: "melhoria",
        text: "Faixas de cima mais longas, para Planinauta ser coisa de quem joga há mais de um ano: Arquimago a partir de 2.500 XP e Planinauta a partir de 5.000 (Mestre em 8.000). As divisões de Arcano foram espaçadas na mesma proporção. Ninguém perdeu faixa.",
      },
    ],
  },
  {
    version: "1.4.1",
    date: "2026-12-07T10:16:00-03:00",
    title: "Nível",
    changes: [
      {
        kind: "novo",
        text: "Nível: cada pessoa ganha XP com partidas, vitórias, abates, conquistas, temporadas e decks diferentes jogados, e sobe de faixa (Neófito, Conjurador, Arcano, Arquimago, Planinauta), cada uma com 3 divisões: Iniciante, Adepto e Mestre. O XP nunca cai e vale todo o histórico.",
      },
      {
        kind: "novo",
        text: "No perfil, o card Nível mostra a faixa e a divisão (ex.: Arcano Adepto), quanto falta para a próxima e de onde veio cada ponto de XP. A faixa também aparece no perfil."
      },
      {
        kind: "novo",
        text: "O símbolo da faixa aparece ao lado do nome em todo o app: ranking, painel, partidas, rivalidades, temporada, conquistas, decks e histórico. Passe o mouse para ver o nome da faixa.",
      },
      {
        kind: "novo",
        text: "Página Níveis (pelo Ranking): o nível de todo mundo, quantas pessoas há em cada faixa e como ganhar XP.",
      },
      {
        kind: "melhoria",
        text: "Conquistas de coleção não dão XP (cadastrar cartas não sobe nível); só contam os decks que já foram jogados em partidas aprovadas.",
      },
      {
        kind: "novo",
        text: "Subidas de faixa no Histórico e na linha do tempo do perfil, com a data em que aconteceram (inclusive as antigas). Quem chega a Planinauta ganha destaque: a centelha se acendeu! A Gazeta da semana também conta quem subiu de faixa.",
      },
      {
        kind: "melhoria",
        text: "O ranking agora é por temporada: durante uma temporada, o Ranking e o Painel mostram a pontuação dela, e cada temporada nova recomeça do zero. Entre uma temporada e outra, fica o resultado final da última. Nível, Elo, vitórias, abates e partidas da carreira não zeram. \"Desde sempre\" continua nos filtros do Ranking.",
      },
      {
        kind: "novo",
        text: "Admin → Temporadas: botão Relançar nas temporadas encerradas. Traz o mesmo tema de volta (ex.: Festas um ano depois), já aberto para trocar as conquistas antes de lançar. Funciona mesmo se o tema tiver sido excluído.",
      },
    ],
  },
  {
    version: "1.4.0",
    date: "2026-12-07T10:15:00-03:00",
    title: "Temporadas",
    changes: [
      {
        kind: "novo",
        text: "Temporadas: cada uma tem tema, datas, ranking próprio e conquistas que só valem nela. A página Temporada mostra a classificação, as conquistas e o seu progresso — e, entre uma temporada e outra, avisa que a próxima vem em breve.",
      },
      {
        kind: "novo",
        text: "Títulos: quem termina em 1º ganha a Coroa da temporada, e quem completa todas as conquistas vira Lenda. Escolha no seu perfil qual título exibir — ele aparece ao lado do nome no perfil, no ranking e nas partidas.",
      },
      {
        kind: "novo",
        text: "No fim de cada temporada — assim que as últimas partidas do período forem moderadas — saem o Pódio e o Campeão, e a Gazeta publica uma edição especial de encerramento. A Gazeta semanal também acompanha a briga da temporada.",
      },
      { kind: "novo", text: "Ranking por temporada: escolha a temporada nos filtros do Ranking." },
      {
        kind: "novo",
        text: "O histórico do grupo marca o começo e o fim de cada temporada, com quem levou a Coroa e quem virou Lenda.",
      },
      {
        kind: "novo",
        text: "Root: tela de Temporadas no Admin para lançar e encerrar temporadas, criar temas (arte, cor, títulos e conquistas temáticas) e novas conquistas base.",
      },
    ],
  },
  {
    version: "1.3.3",
    date: "2026-12-04T16:46:00-03:00",
    title: "Vitória vale pelo tamanho da mesa",
    changes: [
      {
        kind: "melhoria",
        text: "Pontuação da vitória agora acompanha o tamanho da mesa: +1 ponto por jogador (2 jogadores = +2, 4 = +4, 6 = +6), até no máximo +8 em mesas de 8 ou mais. Substitui o antigo +4 (mesa de até 4) / +5 (mesão). Participação, abates e penalidades continuam iguais, e o ranking foi recalculado para todo o histórico; vitórias, abates, mortes e partidas não mudam.",
      },
    ],
  },
  {
    version: "1.3.2",
    date: "2026-12-01T10:27:00-03:00",
    title: "Decks e pontuação nova",
    changes: [
      {
        kind: "correcao",
        text: "Editar deck: a imagem da carta ao lado da lista agora acompanha a rolagem, em vez de ficar parada lá em cima.",
      },
      {
        kind: "melhoria",
        text: "Página do deck reorganizada: a lista aparece separada por tipo (como no editor), sem a caixinha de rolagem, com a imagem da carta ao lado quando você passa o mouse. O checklist pré-jogo e \"Quem pode usar\" ficam numa coluna à direita.",
      },
      {
        kind: "melhoria",
        text: "Checklist pré-jogo mais enxuto: mostra as cartas que faltam na coleção, as divididas com outros decks (e em quais) e os proxies, sem repetir texto.",
      },
      {
        kind: "novo",
        text: "Proxies mais rápidos: um botão marca de uma vez como proxy todas as cartas que não estão na sua coleção (na página do deck e no editor), e o botão \"Como proxy\" no editor faz as cartas adicionadas pela busca já entrarem como proxy.",
      },
      {
        kind: "correcao",
        text: "Painel: o ranking agora segue a mesma ordem da página Ranking (por pontos), mostra a coluna de pontos e só o top 10 — e a sua posição, se você estiver fora dele.",
      },
      {
        kind: "melhoria",
        text: "Partidas: o histórico mostra 20 por página, com botões para ir às mais antigas, e a aba mostra o total de partidas (antes parava nas 100 mais recentes e a página ficava enorme).",
      },
      {
        kind: "melhoria",
        text: "Ajustes visuais: no celular, os números do perfil não deixam mais um cartão sozinho na última linha; em Rivalidades, um aviso mostra que o quadro rola para o lado quando há muita gente.",
      },
      {
        kind: "melhoria",
        text: "Pontuação nova do ranking, valendo para todo o histórico: +0,5 por partida para todos da mesa; vitória +4 (mesa de até 4) ou +5 (mesão de 5 ou mais); eliminar por Dano de Comandante agora vale 1,5. Quem vence não soma pontos pelos abates daquela partida (contra o efeito bola de neve), mas eles continuam contando nos abates, no perfil e nas rivalidades. Morrer por efeito próprio continua tirando 1 ponto. Meio ponto aparece como 50,5.",
      },
      {
        kind: "novo",
        text: "Novo motivo de eliminação: \"Efeito de carta própria\" (ex.: não pagar o custo de um Pacto), que tira 1 ponto de quem morreu, como Drenagem e Mill próprios. A opção \"Outro\" saiu da lista; partidas antigas com ela continuam como estavam.",
      },
    ],
  },
  {
    version: "1.3.1",
    date: "2026-12-01T08:11:00-03:00",
    title: "Coleção gerenciada pelo root",
    changes: [
      {
        kind: "melhoria",
        text: "O root agora pode adicionar cartas à coleção de qualquer jogador (Importar em lote, escolhendo a pessoa em \"Ver coleção de\"), além de ajustar quantidades, marcar troca e remover cartas.",
      },
    ],
  },
  {
    version: "1.3.0",
    date: "2026-11-30T12:13:00-03:00",
    title: "Rivalidades e conquistas",
    changes: [
      {
        kind: "novo",
        text: "Conquistas: 60 selos liberados pelas partidas, pela coleção e pelos decks, com raridade comum, incomum, rara e mítica — valem para todo o histórico, então quem já jogou já tem as suas. Uma vez liberada, a conquista é sua: só sai se a partida que a deu for rejeitada ou excluída.",
      },
      {
        kind: "novo",
        text: "Página de Conquistas com quem já liberou cada uma, quanto do grupo tem e quem foi a primeira pessoa a conseguir. Algumas são secretas: a condição só aparece depois que alguém liberar.",
      },
      {
        kind: "novo",
        text: "Perfil com as conquistas liberadas e o progresso das próximas; o card da partida mostra o selo de quem liberou algo nela.",
      },
      {
        kind: "novo",
        text: "Conquistas raras, míticas e secretas entram no histórico do grupo e ganham destaque na Gazeta da semana.",
      },
      {
        kind: "novo",
        text: "Página de Rivalidades: as duplas que mais se enfrentam e um quadro com o placar de abates, vitórias e mesas de cada jogador contra cada um.",
      },
      {
        kind: "novo",
        text: "Confronto direto entre dois jogadores: placar, como um eliminou o outro e as partidas que jogaram juntos.",
      },
      {
        kind: "novo",
        text: "Perfil do jogador com o Rival (com quem mais troca abates), o Freguês (quem mais elimina) e todos os confrontos diretos.",
      },
      {
        kind: "correcao",
        text: "Ranking, Gazeta, perfil e análises não vão mais ignorar partidas quando o histórico passar de 1000 participações; coleções com mais de 1000 cartas aparecem inteiras, e importar cartas soma certo nas coleções grandes.",
      },
      {
        kind: "melhoria",
        text: "Pontuação dos abates: eliminar por mill do inimigo passa a valer +2 e por veneno +1 (trocaram de valor); eliminar por combo continua contando como abate, mas não dá mais pontos. Vale para todo o histórico do ranking.",
      },
    ],
  },
  {
    version: "1.2.0",
    date: "2026-11-25T12:14:00-03:00",
    title: "IA ligada, mortes no ranking e no perfil",
    changes: [
      {
        kind: "novo",
        text: "IA de verdade (Gemini, plano gratuito) na Gazeta e no estilo de jogo; se a cota do dia acabar, o texto local continua funcionando.",
      },
      { kind: "novo", text: "Ranking mostra as mortes (☠) de cada jogador ao lado dos abates (⚔)." },
      {
        kind: "melhoria",
        text: "Estilo de jogo mais completo: números comparados com o grupo, desempenho por assento e por deck, confrontos diretos, rivalidades, dicas para a próxima mesa e um comandante sugerido.",
      },
      {
        kind: "novo",
        text: "A Gazeta sai sozinha toda segunda-feira à 00h, com as partidas de segunda a domingo — uma edição por semana. O botão de gerar edição saiu.",
      },
      {
        kind: "novo",
        text: "O estilo de jogo de cada jogador também é atualizado sozinho toda segunda-feira, só para quem jogou partidas novas. Gerar fora disso ficou restrito ao root.",
      },
      {
        kind: "novo",
        text: "Se a IA falhar na rotina semanal, o root recebe um aviso e pode refazer a Gazeta ou a análise de cada jogador no Admin.",
      },
      {
        kind: "melhoria",
        text: "Gazeta com mesa a mesa, placar de pontos da semana, quem subiu e caiu no ranking, primeiras vitórias, sequências e um gancho para a próxima rodada.",
      },
      { kind: "correcao", text: "A Gazeta mostrava o nome da conta de sistema quando ela gerava a edição." },
      { kind: "melhoria", text: "Eliminar por mill do inimigo passa a valer +1 ponto (antes +2), como combate, combo e drenagem." },
      {
        kind: "novo",
        text: "Perfil do jogador com as mortes por tipo e o “carrasco”, quem mais eliminou aquele jogador.",
      },
      {
        kind: "melhoria",
        text: "Placar do ranking maior e mais legível: vitórias, abates, mortes, partidas e Win% em colunas, com os pontos em destaque.",
      },
      {
        kind: "melhoria",
        text: "Filtro de cor da coleção: as cartas incolores só aparecem com o ◇ marcado, em vez de vir junto com qualquer cor.",
      },
    ],
  },
  {
    version: "1.1.1",
    date: "2026-11-25T11:00:00-03:00",
    title: "Versões no histórico e correções",
    changes: [
      { kind: "melhoria", text: "O histórico do grupo mostra cada versão do Mesão, com link para as novidades." },
      { kind: "melhoria", text: "Filtro de incolor na coleção: sozinho, mostra só as cartas incolores." },
      {
        kind: "correcao",
        text: "No histórico, quem jogou antes de criar a conta aparecia entrando no grupo depois da própria primeira partida.",
      },
      {
        kind: "correcao",
        text: "Ao corrigir uma partida trocando o deck de alguém, o deck novo ficava sem cores (incolor). As partidas afetadas foram consertadas.",
      },
    ],
  },
  {
    version: "1.1.0",
    date: "2026-11-25T09:53:00-03:00",
    title: "Ranking por pontos, editor de decks e coleção em galeria",
    changes: [
      {
        kind: "novo",
        text: "Ranking por pontos: vitória vale +4; abate vale +2 (dano de comandante, veneno ou mill) ou +1 (combate, combo ou drenagem); morrer por conta própria vale −1. A tabela aparece na página do ranking.",
      },
      { kind: "novo", text: "Perfil do jogador com pontos, abates e quem ele eliminou, por tipo de morte." },
      {
        kind: "novo",
        text: "Editor de deck (botão “Editar deck”, no lugar de “Editar lista”): troque nome, comandante e parceiro; adicione cartas pela busca; ajuste quantidades, proxies e remova cartas, com contador de 100 cartas e aviso de carta fora da cor ou repetida. “Colar lista” continua lá.",
      },
      {
        kind: "novo",
        text: "Coleção em galeria, com as mesmas ações da lista (quantidade, troca, remover), e filtros por nome, tipo, cor e ordenação.",
      },
      {
        kind: "novo",
        text: "O root pode corrigir uma partida já registrada: jogadores, decks, assentos, vencedor, eliminações, data e notas.",
      },
      { kind: "novo", text: "Decks aposentados que nunca entraram em partida podem ser excluídos pelo dono." },
      { kind: "novo", text: "Esta página de novidades, com a versão no rodapé e um aviso no menu quando sai versão nova." },
      { kind: "melhoria", text: "A busca de comandante sugere só cartas que podem ser comandante." },
      { kind: "melhoria", text: "O campo do segundo comandante (Partner) aparece também ao apertar Enter ou sair do campo." },
      { kind: "melhoria", text: "Notas da partida limitadas a 500 caracteres, com contador e rolagem." },
      {
        kind: "melhoria",
        text: "Listas de cartas (novo deck, colar lista e importar coleção) com rolagem e contador de cartas.",
      },
      {
        kind: "correcao",
        text: "Criar um deck colando a lista deixava o deck sem comandante e sem cartas. Os decks afetados foram consertados.",
      },
    ],
  },
  {
    version: "1.0.0",
    date: "2026-11-24T15:30:00-03:00",
    title: "Lançamento do Mesão",
    changes: [
      {
        kind: "novo",
        text: "Registro de partidas com ordem dos assentos, vencedor, e como e por quem cada jogador foi eliminado; moderação pelos admins.",
      },
      { kind: "novo", text: "Decks com Partner, Background e Doctor's Companion, empréstimos e permissões de uso." },
      { kind: "novo", text: "Coleção física com cartas rotacionadas entre decks e proxies (as cartas que faltam)." },
      { kind: "novo", text: "Ranking com quem sobe e quem desce, Gazeta semanal e histórico do grupo." },
    ],
  },
];

export const APP_VERSION = CHANGELOG[0].version;

/* Versão já vista por esta pessoa (conveniência local: o pontinho de "novidade"). */
const SEEN_KEY = "mesao:seen-version";
const SEEN_EVENT = "mesao:seen-version";

export function readSeenVersion(): string | null {
  try {
    return localStorage.getItem(SEEN_KEY);
  } catch {
    return null;
  }
}

export function subscribeSeenVersion(cb: () => void) {
  window.addEventListener(SEEN_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(SEEN_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function markVersionSeen() {
  try {
    localStorage.setItem(SEEN_KEY, APP_VERSION);
  } catch {}
  window.dispatchEvent(new Event(SEEN_EVENT));
}
