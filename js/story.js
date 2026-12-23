// Enduro Drinking Kingdom — la storia: scene animate a tutto schermo (camera in movimento, effetti, narratore, voci), si possono saltare
import { L } from './i18n.js';
import { CHARS } from './kingdom.js';

// ogni scena: img, cam (movimento della camera), fx (effetti), narr (voce narrante), lines (battute dei personaggi)
export const STORY = {
  intro: {
    title: L`Capitolo 1`, name: L`Un giro easy`,
    scenes: [
      { img: 'st1_1', cam: 'up', fx: ['sun', 'dust'], narr: { t: L`All'alba… l'Enduro Drinking Team sale nella valle, in cerca di un posto tutto suo.`, v: 's_narr0' } },
      { img: 'st1_2', cam: 'in', fx: ['leaves', 'sun'], lines: [{ who: 'gabbah', t: L`Ragazzi… qui ci facciamo il Campo Base!`, v: 's_gabbah0' }] },
      { img: 'st1_3', cam: 'out', fx: ['confetti', 'sparkle'], narr: { t: L`Bandiera piantata, birre stappate: il Campo Base dell'EDT è nato!`, v: 's_narr1' } },
      { img: 'st1_4', cam: 'punch', fx: ['leaves', 'shake'], lines: [{ who: 'forestale', t: L`Alt! Qui non si può! Questa è una multa!`, v: 's_forestale0' }] },
      { img: 'st1_5', cam: 'left', fx: ['sparkle', 'leaves'], lines: [{ who: 'gabbah', t: L`Tranquilli… è un giro easy!`, v: 's_gabbah1' }] },
    ],
    end: { t: L`Vinci i livelli, costruisci il Campo Base… e fai scappare la Forestale!`, v: 's_narr2' },
  },
  passo: {
    title: L`Capitolo 2`, name: L`Verso il Passo`,
    scenes: [
      { img: 'st2_1', cam: 'right', fx: ['dust', 'sparkle'], narr: { t: L`Il Campo Base è finito. La Forestale scappa in jeep… ma ha giurato vendetta.`, v: 's_narr3' }, lines: [{ who: 'forestale', t: L`Non finisce qui! Ci vediamo al Passo!`, v: 's_forestale1' }] },
      { img: 'st2_2', cam: 'in', fx: ['snow'], lines: [{ who: 'miti', t: L`Ragazzi, guardate le tracce! È salita al Passo!`, v: 's_miti0' }] },
      { img: 'st2_3', cam: 'left', fx: ['blizzard', 'shiver'], lines: [{ who: 'mirco', t: L`Campa giù… fa un freddo cane… io torno in mutua!`, v: 's_mirco0' }] },
      { img: 'st2_4', cam: 'punch', fx: ['snow', 'shake'], lines: [{ who: 'forestale2', t: L`Quassù comando io! Catene da neve obbligatorie!`, v: 's_forestale2' }] },
    ],
    end: { t: L`Conquista il Passo: neve, ghiaccio… e una Forestale col colbacco.`, v: 's_narr4' },
  },
  cava: {
    title: L`Capitolo 3`, name: L`La Cava`,
    scenes: [
      { img: 'st3_1', cam: 'down', fx: ['avalanche', 'shake'], narr: { t: L`Una valanga travolge la Forestale… e la porta giù, fino a una vecchia cava di marmo.`, v: 's_narr5' }, lines: [{ who: 'forestale2', t: L`Aiutooo!`, v: 's_forestale3' }] },
      { img: 'st3_2', cam: 'right', fx: ['splash', 'sparkle'], lines: [{ who: 'costa', t: L`Guarda che laghetto… qui ci sono trote enormi!`, v: 's_costa0' }] },
      { img: 'st3_3', cam: 'in', fx: ['dust'], lines: [{ who: 'forestale3', t: L`Cantiere chiuso! Caschetto obbligatorio!`, v: 's_forestale4' }] },
      { img: 'st3_4', cam: 'punch', fx: ['debris', 'dust', 'shake'], lines: [{ who: 'purcello', t: L`Ci penso io. Da dietro, come sempre!`, v: 's_purcello0' }] },
    ],
    end: { t: L`Riapri la Cava: nastri, sassi e casse ovunque.`, v: 's_narr6' },
  },
  finale: {
    title: L`Finale`, name: L`Festa in cava`,
    scenes: [
      { img: 'st4_1', cam: 'up', fx: ['fireworks', 'lights'], narr: { t: L`La Cava è dell'EDT. Stanotte… si festeggia!`, v: 's_narr7' }, lines: [{ who: 'svetlana', t: L`Ciao ragazzi! Stasera si balla!`, v: 's_svetlana0' }] },
      { img: 'st4_2', cam: 'in', fx: ['sparkle', 'lights'], lines: [{ who: 'gabbah', t: L`Dai, Forestale… una birra e facciamo pace.`, v: 's_gabbah2' }, { who: 'forestale3', t: L`Va bene… ma solo una!`, v: 's_forestale5' }] },
      { img: 'st4_3', cam: 'out', fx: ['fireworks', 'confetti'], lines: [{ who: 'gabbah', t: L`EDT per sempre! Giro easy!`, v: 's_gabbah3' }] },
    ],
    end: { t: L`La festa va avanti fino all'alba… ma qualcuno ha un piano.`, v: 's_narr9' },
  },
  marocco: {
    title: L`Capitolo 4`, name: L`Il Marocco`,
    scenes: [
      { img: 'st5_1', cam: 'right', fx: ['sun', 'sparkle'], narr: { t: L`Intanto, la Forestale ha un cugino… in Marocco. E l'EDT carica le moto: si parte!`, v: 's_narr10' } },
      { img: 'st5_2', cam: 'punch', fx: ['dust', 'shiver'], lines: [{ who: 'mirco', t: L`Campa giù… qui c'è più sabbia che birra!`, v: 's_mirco1' }, { who: 'costa', t: L`Tieni duro, Mirco! Ti tiro fuori con la canna da pesca!`, v: 's_costa1' }] },
      { img: 'st5_3', cam: 'in', fx: ['sun', 'shake'], lines: [{ who: 'forestale4', t: L`Benvenuti in Marocco! L'autovelox ce l'ho anche nel deserto!`, v: 's_forestale6' }] },
      { img: 'st5_4', cam: 'out', fx: ['lights', 'sparkle'], lines: [{ who: 'svetlana', t: L`Un tè alla menta… e poi si balla!`, v: 's_svetlana1' }, { who: 'gabbah', t: L`Tranquilli… anche qui è un giro easy!`, v: 's_gabbah4' }] },
    ],
    end: { t: L`Conquista il Marocco: sabbia, dune… e autovelox nel deserto!`, v: 's_narr11' },
  },
  fine: {
    title: L`Finale`, name: L`Il Marocco è dell'EDT`,
    scenes: [
      { img: 'st5_5', cam: 'out', fx: ['fireworks', 'confetti'], narr: { t: L`Dopo mille dune e mille tè alla menta… il Marocco è dell'EDT.`, v: 's_narr12' }, lines: [{ who: 'gabbah', t: L`EDT per sempre! Giro easy!`, v: 's_gabbah3' }] },
    ],
    end: { t: L`Ma a settembre, a Monaco di Baviera, apre il tendone più grande del mondo…`, v: 's_narr13' },
  },
  oktober: {
    title: L`Capitolo 5`, name: L`L'Oktoberfest`,
    scenes: [
      { img: 'st6_1', cam: 'right', fx: ['confetti', 'sun'], narr: { t: L`Monaco di Baviera. L'EDT parcheggia le moto davanti al tendone più grande del mondo.`, v: 's_narr14' }, lines: [{ who: 'gabbah', t: L`Lederhosen addosso… si entra!`, v: 's_gabbah5' }] },
      { img: 'st6_2', cam: 'punch', fx: ['sparkle', 'shake'], lines: [{ who: 'forestale5', t: L`Ozapft is! Prima di entrare… il conto!`, v: 's_forestale7' }] },
      { img: 'st6_3', cam: 'in', fx: ['lights', 'confetti'], lines: [{ who: 'svetlana', t: L`Prosit, ragazzi! Tutti sui tavoli!`, v: 's_svetlana2' }, { who: 'mirco', t: L`Campa giù… un altro boccale!`, v: 's_mirco2' }] },
    ],
    end: { t: L`Conquista l'Oktoberfest: boccali da riempire, festoni… e conti da pagare!`, v: 's_narr15' },
  },
  oktofine: {
    title: L`Finale`, name: L`Prosit EDT!`,
    scenes: [
      { img: 'st6_4', cam: 'out', fx: ['fireworks', 'confetti'], narr: { t: L`Dieci boccali, cento brezel e mille cori dopo… l'Oktoberfest è dell'EDT.`, v: 's_narr16' }, lines: [{ who: 'forestale5', t: L`Va bene, va bene… offro io! Prosit!`, v: 's_forestale8' }, { who: 'gabbah', t: L`EDT per sempre! Giro easy!`, v: 's_gabbah3' }] },
    ],
    end: { t: L`Ma la strada di casa passa per un bosco… e stanotte è Halloween.`, v: 's_narr20' },
  },
  hallo: {
    title: L`Capitolo 6`, name: L`Halloween nel bosco`,
    scenes: [
      { img: 'st7_1', cam: 'in', fx: ['leaves', 'dust'], narr: { t: L`Dopo l'Oktoberfest, l'EDT torna a casa di notte… e sbaglia strada. Nel bosco c'è la nebbia, e la luna è piena.`, v: 's_narr17' } },
      { img: 'st7_2', cam: 'left', fx: ['leaves', 'shiver'], lines: [{ who: 'mirco', t: L`Campa giù… qui ci sono i fantasmi! Io torno in tenda!`, v: 's_mirco3' }] },
      { img: 'st7_3', cam: 'punch', fx: ['sparkle', 'shake'], lines: [{ who: 'forestale6', t: L`Benvenuti nel mio bosco… La multa ve la firmo a mezzanotte! Muahahah!`, v: 's_forestale9' }] },
      { img: 'st7_4', cam: 'out', fx: ['sparkle', 'lights'], lines: [{ who: 'svetlana', t: L`Tranquilli ragazzi: una pozione delle mie… e la Forestale torna normale!`, v: 's_svetlana3' }, { who: 'gabbah', t: L`Dolcetto o scherzetto? Per noi… birretta!`, v: 's_gabbah6' }] },
    ],
    end: { t: L`Accendi le lanterne, costruisci il villaggio di Halloween… e caccia la Forestale vampira!`, v: 's_narr18' },
  },
  hallofine: {
    title: L`Finale`, name: L`Il bosco è dell'EDT`,
    scenes: [
      { img: 'st7_5', cam: 'out', fx: ['fireworks', 'confetti'], narr: { t: L`All'alba la nebbia si alza. La Forestale vampira scappa nel suo castello… e il bosco è dell'EDT.`, v: 's_narr19' }, lines: [{ who: 'forestale6', t: L`Va bene, va bene… me ne vado. Tanto odio l'alba!`, v: 's_forestale10' }, { who: 'gabbah', t: L`EDT per sempre! Giro easy!`, v: 's_gabbah3' }] },
    ],
    end: { t: L`Ma il bosco è finito, e sulle montagne cade la prima neve… Arriva Natale!`, v: 's_narr21' },
  },
  natale: {
    title: L`Capitolo 7`, name: L`Natale in baita`,
    scenes: [
      { img: 'st8_1', cam: 'in', fx: ['snow', 'lights'], narr: { t: L`Dopo Halloween arriva l'inverno. L'EDT sale in baita per Natale: neve, presepe e vin brulè.`, v: 's_narr22' } },
      { img: 'st8_2', cam: 'left', fx: ['snow', 'shiver'], lines: [{ who: 'mirco', t: L`Campa giù… io a Natale dormo in tenda anche con la neve!`, v: 's_mirco4' }] },
      { img: 'st8_3', cam: 'punch', fx: ['snow', 'shake'], lines: [{ who: 'forestale7', t: L`Ho ho ho! Quest'anno sotto l'albero trovate… la multa!`, v: 's_forestale11' }] },
      { img: 'st8_4', cam: 'out', fx: ['snow', 'lights'], lines: [{ who: 'svetlana', t: L`A Natale siamo tutti più buoni… tranne la Forestale.`, v: 's_svetlana4' }, { who: 'gabbah', t: L`Allora vin brulè per tutti, e via a costruire la baita!`, v: 's_gabbah7' }] },
    ],
    end: { t: L`Accendi le luci, costruisci il villaggio di Natale… e smaschera la Forestale Babbo Natale!`, v: 's_narr23' },
  },
  natalefine: {
    title: L`Capitolo 7`, name: L`Buon Natale, EDT`,
    scenes: [
      { img: 'st8_5', cam: 'out', fx: ['fireworks', 'snow'], narr: { t: L`La baita è accesa e l'albero brilla. La Forestale Babbo Natale si arrende… e porta pure un regalo.`, v: 's_narr24' }, lines: [{ who: 'forestale7', t: L`Va bene, va bene… questo è per voi. Dentro c'è una multa, ma col fiocco!`, v: 's_forestale12' }, { who: 'gabbah', t: L`Buon Natale EDT! Giro easy!`, v: 's_gabbah8' }] },
    ],
    end: { t: L`Smaltito il panettone, l'EDT scende in città: è quasi Capodanno!`, v: 's_narr25' },
  },
  capodanno: {
    title: L`Capitolo 8`, name: L`Capodanno in città`,
    scenes: [
      { img: 'st9_1', cam: 'in', fx: ['lights', 'confetti'], narr: { t: L`Ultima notte dell'anno. L'EDT arriva in piazza con le moto addobbate, pronta a festeggiare.`, v: 's_narr26' } },
      { img: 'st9_2', cam: 'left', fx: ['lights', 'sparkle'], lines: [{ who: 'costa', t: L`Cotechino e lenticchie portano soldi! E se ci metto una trota, porta anche pesci.`, v: 's_costa2' }] },
      { img: 'st9_3', cam: 'punch', fx: ['fireworks', 'shake'], lines: [{ who: 'forestale8', t: L`Botti senza permesso? Multa! Spumante in strada? Multa! Prrrrr!`, v: 's_forestale13' }] },
      { img: 'st9_4', cam: 'out', fx: ['sparkle', 'confetti'], lines: [{ who: 'purcello', t: L`Il conto alla rovescia lo facciamo noi. E i botti li accendo io!`, v: 's_purcello1' }, { who: 'gabbah', t: L`Prendiamoci la piazza prima di mezzanotte!`, v: 's_gabbah9' }] },
    ],
    end: { t: L`Costruisci la piazza della festa… e porta l'EDT fino a mezzanotte!`, v: 's_narr27' },
  },
  capofine: {
    title: L`Capitolo 8`, name: L`Buon anno, EDT`,
    scenes: [
      { img: 'st9_5', cam: 'out', fx: ['fireworks', 'confetti'], narr: { t: L`Dieci, nove, otto… mezzanotte! Fuochi d'artificio, spumante e la Forestale vigile che balla in piazza.`, v: 's_narr28' }, lines: [{ who: 'forestale8', t: L`E va bene… per stanotte niente multe. Buon anno!`, v: 's_forestale14' }, { who: 'gabbah', t: L`Buon anno EDT! E a gennaio… si parte per la Dakar!`, v: 's_gabbah10' }] },
    ],
    end: { t: L`Gennaio: l'EDT si iscrive alla corsa più dura del mondo. Destinazione Dakar!`, v: 's_narr29' },
  },
  dakar: {
    title: L`Capitolo 9`, name: L`La Dakar`,
    scenes: [
      { img: 'st10_1', cam: 'in', fx: ['sun', 'dust'], narr: { t: L`Diecimila chilometri di deserto, dune e pietre. L'EDT è alla partenza della Dakar… con la borsa frigo.`, v: 's_narr30' } },
      { img: 'st10_2', cam: 'left', fx: ['sun', 'dust'], lines: [{ who: 'miti', t: L`Ho montato sette GoPro: voglio riprendere anche le dune che mi passano sopra!`, v: 's_miti1' }] },
      { img: 'st10_3', cam: 'punch', fx: ['dust', 'shake'], lines: [{ who: 'forestale9', t: L`Commissario di gara! Roadbook sbagliato? Penalità… e multa!`, v: 's_forestale15' }] },
      { img: 'st10_4', cam: 'out', fx: ['sparkle', 'lights'], lines: [{ who: 'renard', t: L`La moto la sistemo io… domani.`, v: 's_renard0' }, { who: 'gabbah', t: L`Domani siamo già in Senegal, Renard!`, v: 's_gabbah11' }] },
    ],
    end: { t: L`Costruisci il bivacco, attraversa il deserto… e porta l'EDT sul podio del Lago Rosa!`, v: 's_narr31' },
  },
  dakarfine: {
    title: L`Finale`, name: L`L'EDT sul podio`,
    scenes: [
      { img: 'st10_5', cam: 'out', fx: ['fireworks', 'confetti'], narr: { t: L`Lago Rosa, Senegal. Dopo nove regni e mille multe, l'EDT sale sul podio della Dakar. La Forestale si arrende per sempre.`, v: 's_narr32' }, lines: [{ who: 'forestale9', t: L`Basta, mi arrendo! Il blocchetto lo appendo al chiodo.`, v: 's_forestale16' }, { who: 'gabbah', t: L`EDT per sempre! Tranquilli, era un giro easy!`, v: 's_gabbah12' }] },
    ],
    end: { t: L`Fine… per ora. Grazie per aver giocato con l'Enduro Drinking Team!`, v: 's_narr8' },
  },
  gusta: {
    title: L`Capitolo 10`, name: L`Il Gusta Ranch`,
    scenes: [
      { img: 'st11_1', cam: 'in', fx: ['sun', 'sparkle'], narr: { t: L`Tornata dal deserto, l'EDT ha le moto a pezzi. C'è un solo posto dove portarle: il tempio del pazzo inventore.`, v: 's_narr33' }, lines: [{ who: 'gusta', t: L`Benvenuti al Gusta Ranch!`, v: 's_gusta0' }] },
      { img: 'st11_4', cam: 'right', fx: ['sparkle', 'dust'], narr: { t: L`Moto piegate, forcelle storte, marmitte piene di sabbia. Gusta accende trapano e saldatrice: nessuna moto esce dal Ranch come è entrata.`, v: 's_narr40' }, lines: [{ who: 'gusta', t: L`Questa la sistemo con due chiodi e un po' di gas a martello!`, v: 's_gusta1' }] },
      { img: 'st11_2', cam: 'punch', fx: ['dust', 'shake'], lines: [{ who: 'forestale10', t: L`Revisione! Libretto, targa e bollino blu. Subito!`, v: 's_forestale17' }, { who: 'gabbah', t: L`Ma non si era arreso per sempre?`, v: 's_gabbah16' }] },
      { img: 'st11_5', cam: 'left', fx: ['dust', 'shake'], lines: [{ who: 'purcello', t: L`Gomme chiodate montate. Le provo io… da dietro, come sempre!`, v: 's_purcello2' }, { who: 'renard', t: L`Io le monto domani. Oggi le guardo.`, v: 's_renard1' }, { who: 'forestale10', t: L`Gomme chiodate senza omologazione? Verbale!`, v: 's_forestale19' }] },
    ],
    end: { t: L`Costruisci l'officina, chioda le gomme… e fai passare la revisione alla Bestia Nera!`, v: 's_narr34' },
  },
  gustafine: {
    title: L`Gran finale`, name: L`Gas a martello`,
    scenes: [
      { img: 'st11_3', cam: 'out', fx: ['fireworks', 'confetti'], narr: { t: L`Dieci regni, mille multe e una revisione passata per miracolo. Al Gusta Ranch si festeggia fino all'alba.`, v: 's_narr35' }, lines: [{ who: 'forestale10', t: L`Revisione superata. Ma non ditelo a nessuno.`, v: 's_forestale18' }, { who: 'gabbah', t: L`EDT per sempre! Tranquilli, era un giro easy!`, v: 's_gabbah12' }] },
    ],
    end: { t: L`Ma la festa vera deve ancora cominciare: Mirco e il Gabbah compiono gli anni!`, v: 's_narr36' },
  },
  fest: {
    title: L`Capitolo 11`, name: L`Il Mirco e Gabbah Fest`,
    scenes: [
      { img: 'st12_1', cam: 'in', fx: ['confetti', 'sparkle'], narr: { t: L`Due compleanni, una sola festa. Sul prato si monta il palco: è il Mirco e Gabbah Fest!`, v: 's_narr37' }, lines: [{ who: 'mirco', t: L`Microfono acceso? Si parte!`, v: 's_mirco5' }, { who: 'gabbah', t: L`Buon compleanno a noi! Che il Fest abbia inizio!`, v: 's_gabbah13' }] },
      { img: 'st12_4', cam: 'right', fx: ['lights', 'confetti'], narr: { t: L`Cala il sole e si accendono le luci: alla console sale Svetlana.`, v: 's_narr41' }, lines: [{ who: 'svetlana', t: L`Mani in alto, EDT! Questo pezzo è per i festeggiati!`, v: 's_svetlana5' }, { who: 'mirco', t: L`Campa giù… stanotte non si dorme in tenda!`, v: 's_mirco6' }] },
      { img: 'st12_2', cam: 'punch', fx: ['shake'], lines: [{ who: 'forestale11', t: L`Schiamazzi notturni! Il fonometro è nel rosso!`, v: 's_forestale20' }, { who: 'gabbah', t: L`Ma è solo musica… a tutto volume!`, v: 's_gabbah14' }] },
    ],
    end: { t: L`Monta il palco, accendi la griglia… e non farti beccare dal fonometro della Forestale!`, v: 's_narr38' },
  },
  festfine: {
    title: L`Gran finale`, name: L`Tanti auguri, EDT`,
    scenes: [
      { img: 'st12_5', cam: 'in', fx: ['lights', 'sparkle'], narr: { t: L`Mezzanotte. Arriva la torta più grande mai vista al Fest.`, v: 's_narr42' }, lines: [{ who: 'gabbah', t: L`Mirco, al tre soffiamo insieme. Uno, due…`, v: 's_gabbah17' }, { who: 'forestale11', t: L`Fermi! Quel fumo supera il limite consentito!`, v: 's_forestale21' }] },
      { img: 'st12_3', cam: 'out', fx: ['fireworks', 'confetti'], narr: { t: L`Undici regni, una torta enorme e una Forestale che balla. Il Fest dell'EDT entra nella leggenda.`, v: 's_narr39' }, lines: [{ who: 'forestale11', t: L`Va bene, va bene… un ballo solo. Poi vi multo.`, v: 's_forestale22' }, { who: 'gabbah', t: L`EDT per sempre! E l'anno prossimo si rifà!`, v: 's_gabbah15' }] },
    ],
    end: { t: L`Ma dopo una festa così… serve una vacanza al mare!`, v: 's_narr47' },
  },
  sard: {
    title: L`Capitolo 12`, name: L`Sardegna on the road`,
    scenes: [
      { img: 'st13_1', cam: 'in', fx: ['sun', 'sparkle'], narr: { t: L`Dopo il Fest serve una vacanza. L'EDT carica le moto sul traghetto: destinazione Sardegna!`, v: 's_narr43' }, lines: [{ who: 'gabbah', t: L`Mare, sterrati e porceddu. Tranquilli, è un giro easy!`, v: 's_gabbah18' }] },
      { img: 'st13_2', cam: 'left', fx: ['splash', 'sparkle'], lines: [{ who: 'costa', t: L`Ho preso un polpo! …No, è un'alga.`, v: 's_costa3' }, { who: 'mirco', t: L`Campa giù, Costa: stasera si mangia porceddu!`, v: 's_mirco7' }] },
      { img: 'st13_3', cam: 'right', fx: ['dust', 'shake'], narr: { t: L`Sterrati bianchi, macchia mediterranea e torri di pietra antiche: la Sardegna è un parco giochi per l'enduro.`, v: 's_narr44' }, lines: [{ who: 'svetlana', t: L`Ultimo al nuraghe paga il mirto!`, v: 's_svetlana6' }] },
      { img: 'st13_4', cam: 'punch', fx: ['shake'], lines: [{ who: 'forestale12', t: L`Moto sulla sabbia? Questa è area protetta! Verbale!`, v: 's_forestale23' }, { who: 'gabbah', t: L`Ma ci stavamo solo… abbronzando le gomme!`, v: 's_gabbah19' }] },
    ],
    end: { t: L`Costruisci il chiringuito, accendi lo spiedo… e occhio alla Forestale del demanio!`, v: 's_narr45' },
  },
  sardfine: {
    title: L`Gran finale`, name: L`Tramonto sul mare`,
    scenes: [
      { img: 'st13_5', cam: 'out', fx: ['sun', 'confetti'], narr: { t: L`Dodici regni, un'isola intera e un tramonto che sembra dipinto.`, v: 's_narr46' }, lines: [{ who: 'forestale12', t: L`Va bene, per stavolta chiudo un occhio. Ma passatemi un pezzo di porceddu.`, v: 's_forestale24' }, { who: 'gabbah', t: L`EDT per sempre! E l'anno prossimo… Corsica?`, v: 's_gabbah20' }] },
    ],
    end: { t: L`Ma l'estate finisce, e l'EDT ha voglia di una sfida nuova… a colpi di rime!`, v: 's_narr57' },
  },
  battle: {
    title: L`Capitolo 13`, name: L`EDT Battle`,
    scenes: [
      { img: 'st14_1', cam: 'in', fx: ['lights', 'sparkle'], narr: { t: L`Dopo il mare, l'EDT torna in pista. Ma stavolta non si sfida col gas: si sfida col microfono!`, v: 's_narr48' }, lines: [{ who: 'gabbah', t: L`Benvenuti alla EDT Battle! Chi perde paga da bere a tutti!`, v: 's_gabbah21' }] },
      { img: 'st14_2', cam: 'left', fx: ['shake', 'lights'], lines: [{ who: 'sergio', t: L`Renard, le tue moto stanno in piedi col nastro americano!`, v: 's_sergio0' }, { who: 'renard', t: L`E tu, Sergione? Freni così tardi che arrivi domani!`, v: 's_renard2' }] },
      { img: 'st14_3', cam: 'right', fx: ['confetti'], narr: { t: L`Sul ring arrivano Costa e Linus. Costa ha portato il suo microfono preferito… è una trota.`, v: 's_narr49' }, lines: [{ who: 'costa', t: L`Questa rima è fresca, pescata stamattina!`, v: 's_costa4' }, { who: 'linus', t: L`Basta Costa, mi fa male la pancia dal ridere!`, v: 's_linus0' }] },
      { img: 'st14_4', cam: 'punch', fx: ['shake'], lines: [{ who: 'forestale13', t: L`Rime senza autorizzazione! Volume oltre il limite! Zero punti a tutti!`, v: 's_forestale25' }, { who: 'angelo', t: L`Zero? Ma io non ho ancora cominciato!`, v: 's_angelo0' }] },
    ],
    end: { t: L`Costruisci il palco, accendi le casse… e convinci la Forestale giudice!`, v: 's_narr50' },
  },
  battlefine: {
    title: L`Gran finale`, name: L`Il campione della Battle`,
    scenes: [
      { img: 'st14_5', cam: 'out', fx: ['fireworks', 'confetti'], narr: { t: L`Tredici regni e una cintura d'oro: la EDT Battle ha il suo campione.`, v: 's_narr51' }, lines: [{ who: 'forestale13', t: L`Va bene, dieci punti. Ma solo perché il ritornello mi è rimasto in testa.`, v: 's_forestale26' }, { who: 'gabbah', t: L`EDT per sempre! E adesso tutti in moto… piano, eh!`, v: 's_gabbah22' }] },
    ],
    end: { t: L`Ma qualcuno, uscendo dal parcheggio, ha dato un po' troppo gas…`, v: 's_narr52' },
  },
  frattura: {
    title: L`Capitolo 14`, name: L`Frattura Easy`,
    scenes: [
      { img: 'st15_1', cam: 'right', fx: ['dust', 'shake'], narr: { t: L`Il salto più bello della giornata. L'atterraggio… un po' meno.`, v: 's_narr53' }, lines: [{ who: 'mirco', t: L`Tranquilli, è solo una frattura easy!`, v: 's_mirco8' }] },
      { img: 'st15_2', cam: 'in', fx: ['sparkle'], lines: [{ who: 'miti', t: L`Ripreso tutto in 4K! Mirco, rifallo che non era a fuoco.`, v: 's_miti2' }, { who: 'mirco', t: L`Miti, la prossima caduta la fai tu!`, v: 's_mirco9' }] },
      { img: 'st15_3', cam: 'left', fx: ['sparkle'], narr: { t: L`All'ospedale c'è chi ha il gesso e chi ha nostalgia. Purcello pensa solo alla sua T7, rimasta sola in garage.`, v: 's_narr54' }, lines: [{ who: 'purcello', t: L`Povera T7… chissà se le manco.`, v: 's_purcello3' }, { who: 'svetlana', t: L`Su, una camomilla e passa tutto.`, v: 's_svetlana7' }] },
      { img: 'st15_4', cam: 'punch', fx: ['shake'], lines: [{ who: 'forestale14', t: L`Birra in corsia? In questo reparto si beve solo camomilla!`, v: 's_forestale27' }, { who: 'gabbah', t: L`Ma è camomilla… alla spina!`, v: 's_gabbah23' }] },
    ],
    end: { t: L`Costruisci il reparto, rimetti in piedi Mirco… e non fare arrabbiare la caposala!`, v: 's_narr55' },
  },
  frattfine: {
    title: L`Gran finale`, name: L`Dimesso!`,
    scenes: [
      { img: 'st15_5', cam: 'out', fx: ['sun', 'confetti'], narr: { t: L`Quattordici regni, un gesso firmato da tutti e una moto nuova fiammante.`, v: 's_narr56' }, lines: [{ who: 'forestale14', t: L`Dimesso! E che non vi riveda qui prima di un mese.`, v: 's_forestale28' }, { who: 'mirco', t: L`Campa giù, caposala: ci vediamo al prossimo salto!`, v: 's_mirco10' }] },
    ],
    end: { t: L`Il gesso è tolto, le moto sono pronte… e il Gabbah ha ancora una promessa da mantenere.`, v: 's_narr67' },
  },
  corsica: {
    title: L`Capitolo 15`, name: L`Corsica selvaggia`,
    scenes: [
      { img: 'st16_1', cam: 'in', fx: ['sun', 'sparkle'], narr: { t: L`Il gesso è tolto e Mirco è guarito. Il Gabbah lo aveva promesso: quest'anno si va in Corsica!`, v: 's_narr58' }, lines: [{ who: 'gabbah', t: L`Ve l'avevo detto: dopo la Sardegna… la Corsica! Tranquilli, è un giro easy!`, v: 's_gabbah24' }] },
      { img: 'st16_2', cam: 'left', fx: ['dust', 'shake'], lines: [{ who: 'renard', t: L`Ma queste mucche non si spostano mai?`, v: 's_renard3' }, { who: 'costa', t: L`Lasciale stare, Renard: qui comandano loro.`, v: 's_costa5' }] },
      { img: 'st16_3', cam: 'right', fx: ['dust', 'sparkle'], narr: { t: L`Sentieri di granito rosso, profumo di macchia e salite che non finiscono mai.`, v: 's_narr59' }, lines: [{ who: 'svetlana', t: L`Ultimo in cima offre il caffè a tutti!`, v: 's_svetlana8' }] },
      { img: 'st16_4', cam: 'punch', fx: ['shake'], lines: [{ who: 'forestale15', t: L`Alt! Moto sul sentiero dei pastori? Verbale, in due lingue!`, v: 's_forestale29' }, { who: 'mirco', t: L`Campa giù, gendarme! Stavamo solo portando le castagne al paese.`, v: 's_mirco11' }] },
    ],
    end: { t: L`Costruisci il porto, accendi le castagne… e occhio alla Forestale gendarme!`, v: 's_narr60' },
  },
  corsicafine: {
    title: L`Gran finale`, name: L`Festa sui bastioni`,
    scenes: [
      { img: 'st16_5', cam: 'out', fx: ['fireworks', 'confetti'], narr: { t: L`Quindici regni, un'isola di granito e una festa sui bastioni che si sente fino in Sardegna.`, v: 's_narr61' }, lines: [{ who: 'forestale15', t: L`Va bene, niente verbale. Ma la prossima volta portatemi il formaggio.`, v: 's_forestale30' }, { who: 'gabbah', t: L`EDT per sempre! E adesso… si torna a casa in tempo per il Carnevale!`, v: 's_gabbah25' }] },
    ],
    end: { t: L`A casa però è già febbraio, e in paese sfilano i carri…`, v: 's_narr62' },
  },
  carnevale: {
    title: L`Capitolo 16`, name: L`Carnevale EDT`,
    scenes: [
      { img: 'st17_1', cam: 'in', fx: ['confetti', 'sparkle'], narr: { t: L`Febbraio. In paese sfilano i carri, e l'EDT ha deciso: quest'anno il carro più bello sarà il suo!`, v: 's_narr63' }, lines: [{ who: 'gabbah', t: L`Cartapesta, colla e birra. Costruiamo il carro più grande della storia!`, v: 's_gabbah26' }] },
      { img: 'st17_2', cam: 'left', fx: ['confetti'], lines: [{ who: 'miti', t: L`Io vado da supereroe. Protettore dell'EDT, ovviamente.`, v: 's_miti3' }, { who: 'purcello', t: L`E io da gallina gigante… non chiedetemi perché.`, v: 's_purcello4' }] },
      { img: 'st17_3', cam: 'right', fx: ['shake', 'confetti'], narr: { t: L`Poi parte la battaglia delle arance. Nessuno ne esce asciutto.`, v: 's_narr64' }, lines: [{ who: 'sergio', t: L`Questa era per la frenata dell'anno scorso!`, v: 's_sergio1' }, { who: 'linus', t: L`Basta, basta, mi fa male la pancia dal ridere!`, v: 's_linus1' }] },
      { img: 'st17_4', cam: 'punch', fx: ['shake'], lines: [{ who: 'forestale16', t: L`Sotto la maschera c'è sempre la Forestale! Questo carro è troppo alto: verbale!`, v: 's_forestale31' }, { who: 'angelo', t: L`Ma è Carnevale! Ogni scherzo vale!`, v: 's_angelo1' }] },
    ],
    end: { t: L`Costruisci il carro, prepara le frittelle… e smaschera la Forestale!`, v: 's_narr65' },
  },
  carnevalefine: {
    title: L`Gran finale`, name: L`Il Re del Carnevale`,
    scenes: [
      { img: 'st17_5', cam: 'out', fx: ['fireworks', 'confetti'], narr: { t: L`Sedici regni e un carro che fa il giro del paese tre volte. L'EDT vince il Carnevale.`, v: 's_narr66' }, lines: [{ who: 'forestale16', t: L`Va bene, il carro più bello è il vostro. Ma la maschera me la tengo.`, v: 's_forestale32' }, { who: 'gabbah', t: L`EDT per sempre! Viva il Re del Carnevale!`, v: 's_gabbah27' }] },
    ],
    end: { t: L`Il carro è smontato, ma in soffitta il Gabbah ha trovato un vecchio cappello da cowboy…`, v: 's_narr68' },
  },
  farwest: {
    title: L`Capitolo 17`, name: L`Far West`,
    scenes: [
      { img: 'st18_1', cam: 'in', fx: ['sun', 'dust'], narr: { t: L`Il Gabbah si mette il cappello da cowboy e decide: quest'anno si va nel Far West!`, v: 's_narr69' }, lines: [{ who: 'gabbah', t: L`Stivali, cappello e moto al posto dei cavalli. Yee-haw, è un giro easy!`, v: 's_gabbah28' }] },
      { img: 'st18_2', cam: 'left', fx: ['dust'], lines: [{ who: 'renard', t: L`Qui l'acqua costa più della benzina.`, v: 's_renard4' }, { who: 'costa', t: L`E la birra? Dimmi che al saloon c'è la birra.`, v: 's_costa6' }] },
      { img: 'st18_3', cam: 'right', fx: ['dust', 'shake'], narr: { t: L`Canyon rossi, polvere dappertutto e un treno a vapore da battere in volata.`, v: 's_narr70' }, lines: [{ who: 'svetlana', t: L`Chi arriva ultimo alla stazione paga il saloon!`, v: 's_svetlana9' }] },
      { img: 'st18_4', cam: 'punch', fx: ['shake'], lines: [{ who: 'forestale17', t: L`Fermi tutti! In questa città lo sceriffo sono io. C'è una taglia sulle vostre moto!`, v: 's_forestale33' }, { who: 'mirco', t: L`Campa giù, sceriffa! Siamo solo di passaggio.`, v: 's_mirco12' }] },
    ],
    end: { t: L`Costruisci il saloon, carica la dinamite… e occhio alla Forestale sceriffo!`, v: 's_narr71' },
  },
  farwestfine: {
    title: L`Gran finale`, name: L`Il rodeo in moto`,
    scenes: [
      { img: 'st18_5', cam: 'out', fx: ['fireworks', 'dust'], narr: { t: L`Diciassette regni, un rodeo in moto e un saloon che non chiude mai.`, v: 's_narr72' }, lines: [{ who: 'forestale17', t: L`Va bene, vi tolgo la taglia. Ma il cappello d'oro me lo tengo.`, v: 's_forestale34' }, { who: 'gabbah', t: L`EDT per sempre! E adesso… a casa, che in paese c'è la sagra!`, v: 's_gabbah29' }] },
    ],
    end: { t: L`A casa profuma già di salsicce e polenta: è tempo di sagra…`, v: 's_narr73' },
  },
  sagra: {
    title: L`Capitolo 18`, name: L`Sagra di paese`,
    scenes: [
      { img: 'st19_1', cam: 'in', fx: ['sparkle', 'sun'], narr: { t: L`Settembre in paese: tendoni, salsicce alla griglia e la banda in piazza. È la sagra!`, v: 's_narr74' }, lines: [{ who: 'gabbah', t: L`Stasera si mangia, si beve e si balla. Il giro easy lo facciamo domani!`, v: 's_gabbah30' }] },
      { img: 'st19_2', cam: 'left', fx: ['sparkle'], lines: [{ who: 'purcello', t: L`Questa salsiccia è più lunga della mia moto!`, v: 's_purcello5' }, { who: 'linus', t: L`E tu te la sei già mangiata a metà!`, v: 's_linus2' }] },
      { img: 'st19_3', cam: 'right', fx: ['confetti', 'shake'], narr: { t: L`Poi c'è l'albero della cuccagna: chi arriva in cima vince il prosciutto.`, v: 's_narr75' }, lines: [{ who: 'miti', t: L`Lo filmo io. Anzi no, salgo io!`, v: 's_miti4' }] },
      { img: 'st19_4', cam: 'punch', fx: ['shake'], lines: [{ who: 'forestale18', t: L`Moto parcheggiate davanti al tendone? Verbale… e un biglietto della lotteria!`, v: 's_forestale35' }, { who: 'sergio', t: L`Va bene, ma se vinco il prosciutto lo dividiamo.`, v: 's_sergio2' }] },
    ],
    end: { t: L`Accendi la griglia, prepara la polenta… e occhio alla Forestale della Pro Loco!`, v: 's_narr76' },
  },
  sagrafine: {
    title: L`Gran finale`, name: L`Il liscio in balera`,
    scenes: [
      { img: 'st19_5', cam: 'out', fx: ['fireworks', 'confetti'], narr: { t: L`Diciotto regni, una sagra che dura tre giorni e un liscio ballato con gli stivali da cross.`, v: 's_narr77' }, lines: [{ who: 'forestale18', t: L`Va bene, il primo premio della lotteria è vostro. Ma il valzer lo ballo col Gabbah.`, v: 's_forestale36' }, { who: 'gabbah', t: L`EDT per sempre! Viva la sagra!`, v: 's_gabbah31' }] },
    ],
    end: { t: L`Finita la sagra, al bar il Gabbah trova un volantino: gara di hard enduro, solo per pazzi…`, v: 's_narr78' },
  },
  hardenduro: {
    title: L`Capitolo 19`, name: L`Hard Enduro`,
    scenes: [
      { img: 'st20_1', cam: 'in', fx: ['dust', 'sun'], narr: { t: L`Sul volantino c'era scritto: la gara più dura delle montagne. L'EDT si iscrive… per scherzo.`, v: 's_narr79' }, lines: [{ who: 'gabbah', t: L`Tranquilli, è un giro easy! Solo qualche sasso.`, v: 's_gabbah32' }] },
      { img: 'st20_2', cam: 'left', fx: ['shake', 'dust'], lines: [{ who: 'renard', t: L`La mia moto è sparita nel fango!`, v: 's_renard5' }, { who: 'svetlana', t: L`Spingi, Renard, spingi!`, v: 's_svetlana10' }] },
      { img: 'st20_3', cam: 'right', fx: ['dust', 'shake'], narr: { t: L`Salite impossibili, tronchi bagnati e massi grandi come furgoni.`, v: 's_narr80' }, lines: [{ who: 'purcello', t: L`Turbo Purcello, attivazione!`, v: 's_purcello6' }] },
      { img: 'st20_4', cam: 'punch', fx: ['shake'], lines: [{ who: 'forestale19', t: L`Commissario di percorso! Tempo massimo superato: penalità!`, v: 's_forestale37' }, { who: 'angelo', t: L`Ma se siamo partiti adesso!`, v: 's_angelo2' }] },
    ],
    end: { t: L`Costruisci il paddock, supera la salita impossibile… e occhio alla Forestale commissario!`, v: 's_narr81' },
  },
  hardendurofine: {
    title: L`Gran finale`, name: L`Il podio del fango`,
    scenes: [
      { img: 'st20_5', cam: 'out', fx: ['fireworks', 'confetti'], narr: { t: L`Diciannove regni, cento cadute e un arrivo tutto di fango.`, v: 's_narr82' }, lines: [{ who: 'forestale19', t: L`Va bene, siete arrivati. Fuori tempo massimo, ma arrivati.`, v: 's_forestale38' }, { who: 'gabbah', t: L`EDT per sempre! E adesso… una vacanza al fresco!`, v: 's_gabbah33' }] },
    ],
    end: { t: L`Al fresco davvero: il Gabbah ha prenotato un traghetto per l'Islanda…`, v: 's_narr83' },
  },
  islanda: {
    title: L`Capitolo 20`, name: L`Islanda`,
    scenes: [
      { img: 'st21_1', cam: 'in', fx: ['snow', 'sparkle'], narr: { t: L`Ghiacciai, vulcani e strade di sabbia nera. Benvenuti in Islanda!`, v: 's_narr84' }, lines: [{ who: 'gabbah', t: L`Brrr! Qui serve una birra calda… esiste?`, v: 's_gabbah34' }] },
      { img: 'st21_2', cam: 'left', fx: ['snow'], lines: [{ who: 'costa', t: L`Guarda, pecore! Più pecore che persone.`, v: 's_costa7' }, { who: 'mirco', t: L`Campa giù, che qui il vento ti porta via la moto.`, v: 's_mirco13' }] },
      { img: 'st21_3', cam: 'right', fx: ['shake', 'sparkle'], narr: { t: L`Poi un geyser esplode a un metro dalle moto.`, v: 's_narr85' }, lines: [{ who: 'linus', t: L`Ahah, doccia gratis!`, v: 's_linus3' }] },
      { img: 'st21_4', cam: 'punch', fx: ['shake', 'snow'], lines: [{ who: 'forestale20', t: L`Ranger islandese! Fuoristrada vietato sul muschio: verbale!`, v: 's_forestale39' }, { who: 'sergio', t: L`Ma noi stiamo sulla strada… quasi.`, v: 's_sergio3' }] },
    ],
    end: { t: L`Costruisci la casetta, accendi le terme… e occhio alla Forestale islandese!`, v: 's_narr86' },
  },
  islandafine: {
    title: L`Gran finale`, name: L`L'aurora boreale`,
    scenes: [
      { img: 'st21_5', cam: 'out', fx: ['sparkle', 'snow'], narr: { t: L`Venti regni e un'aurora boreale che balla sopra le tende.`, v: 's_narr87' }, lines: [{ who: 'forestale20', t: L`Va bene, niente verbale. Quest'aurora è troppo bella per arrabbiarsi.`, v: 's_forestale40' }, { who: 'gabbah', t: L`EDT per sempre! E adesso… ancora più su!`, v: 's_gabbah35' }] },
    ],
    end: { t: L`Più su delle nuvole, più su dell'aurora… il Gabbah guarda la Luna.`, v: 's_narr88' },
  },
  luna: {
    title: L`Capitolo 21`, name: L`Luna EDT`,
    scenes: [
      { img: 'st22_1', cam: 'in', fx: ['sparkle', 'shake'], narr: { t: L`Il Gabbah ha deciso: l'ultimo giro easy si fa sulla Luna!`, v: 's_narr89' }, lines: [{ who: 'gabbah', t: L`Casco, tuta e moto spaziale. Tranquilli, è un giro easy… a gravità zero!`, v: 's_gabbah36' }] },
      { img: 'st22_2', cam: 'left', fx: ['sparkle'], lines: [{ who: 'miti', t: L`Sto filmando il salto più lungo della storia!`, v: 's_miti5' }, { who: 'svetlana', t: L`Ultimo alla base offre la birra spaziale!`, v: 's_svetlana11' }] },
      { img: 'st22_3', cam: 'right', fx: ['dust', 'sparkle'], narr: { t: L`Crateri, polvere grigia e la Terra che brilla nel cielo.`, v: 's_narr90' }, lines: [{ who: 'costa', t: L`Da quassù non si vede nemmeno una trota.`, v: 's_costa8' }] },
      { img: 'st22_4', cam: 'punch', fx: ['shake'], lines: [{ who: 'forestale21', t: L`Polizia Spaziale! Moto senza targa sulla Luna? Verbale intergalattico!`, v: 's_forestale41' }, { who: 'renard', t: L`Ma qui non c'è nemmeno la strada!`, v: 's_renard6' }] },
    ],
    end: { t: L`Costruisci la base, pianta la bandiera… e occhio alla Forestale spaziale!`, v: 's_narr91' },
  },
  lunafine: {
    title: L`Gran finale`, name: L`La bandiera EDT sulla Luna`,
    scenes: [
      { img: 'st22_5', cam: 'out', fx: ['fireworks', 'sparkle'], narr: { t: L`Ventuno regni, dalla Valle fino alla Luna. L'EDT ha conquistato tutto.`, v: 's_narr92' }, lines: [{ who: 'forestale21', t: L`Va bene, avete vinto voi. Ma questo verbale lo incornicio.`, v: 's_forestale42' }, { who: 'gabbah', t: L`EDT per sempre! Fino alla Luna e ritorno!`, v: 's_gabbah37' }] },
    ],
    end: { t: L`Fine… per ora. Grazie per aver giocato con l'Enduro Drinking Team!`, v: 's_narr8' },
  },
  // @@MONDI-STORY
};
export const STORY_ORDER = ['intro', 'passo', 'cava', 'finale', 'marocco', 'fine', 'oktober', 'oktofine', 'hallo', 'hallofine', 'natale', 'natalefine', 'capodanno', 'capofine', 'dakar', 'dakarfine', 'gusta', 'gustafine', 'fest', 'festfine', 'sard', 'sardfine', 'battle', 'battlefine', 'frattura', 'frattfine', 'corsica', 'corsicafine', 'carnevale', 'carnevalefine', 'farwest', 'farwestfine', 'sagra', 'sagrafine', 'hardenduro', 'hardendurofine', 'islanda', 'islandafine', 'luna', 'lunafine'];

let opts = {};
export function initStory(o) { opts = o; }   // { I, SRC, voiceSrc, duck, canVoice, click }

// ---------- effetti (particelle su canvas) ----------
const R = (a, b) => a + Math.random() * (b - a);
const CONF = ['#ffd34d', '#e8322a', '#2f5fa8', '#ffffff', '#4fd25f', '#ff4fa3'];
function makeFx(cv) {
  const ctx = cv.getContext('2d');
  let W = 0, H = 0, parts = [], kinds = [], raf = 0, last = 0, t = 0, boomT = 0;
  const fit = () => { const d = Math.min(2, window.devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
  fit();
  const spawn = (k, init) => {
    const y0 = init ? R(0, H) : -20;
    switch (k) {
      case 'snow': return { k, x: R(0, W), y: y0, r: R(1.5, 4.5), vx: R(-15, 15), vy: R(30, 80), a: R(.6, 1), w: R(0, 6) };
      case 'blizzard': return { k: 'snow', x: init ? R(0, W) : -10, y: R(0, H), r: R(1.5, 4), vx: R(260, 480), vy: R(40, 110), a: R(.5, .95), w: 0 };
      case 'avalanche': return { k: 'puff', x: R(-.1, .7) * W, y: init ? R(0, H) : -60, r: R(30, 90), vx: R(20, 90), vy: R(220, 420), a: R(.35, .7), c: '255,255,255' };
      case 'dust': return { k: 'puff', x: R(0, W), y: R(H * .55, H * 1.05), r: R(20, 60), vx: R(-25, 25), vy: R(-30, -8), a: R(.12, .3), c: '225,195,150', life: R(3, 6) };
      case 'leaves': return { k, x: R(0, W), y: y0, r: R(5, 10), vx: R(-30, 30), vy: R(35, 70), a: 1, rot: R(0, 6), vr: R(-3, 3), c: ['#5aa83a', '#8cc63f', '#3f7f2a', '#d9a521'][Math.floor(R(0, 4))] };
      case 'confetti': return { k, x: R(0, W), y: y0, r: R(4, 8), vx: R(-40, 40), vy: R(70, 150), a: 1, rot: R(0, 6), vr: R(-8, 8), c: CONF[Math.floor(R(0, CONF.length))] };
      case 'sparkle': return { k, x: R(0, W), y: R(0, H), r: R(2, 5), a: 0, ph: R(0, 6.3), sp: R(2, 4), life: R(1.5, 3) };
      case 'lights': return { k: 'bokeh', x: R(0, W), y: R(0, H * .6), r: R(6, 20), a: 0, ph: R(0, 6.3), sp: R(.8, 1.6), c: ['255,210,90', '255,120,200', '120,200,255'][Math.floor(R(0, 3))], life: R(3, 6) };
      case 'splash': return { k: 'drop', x: R(.1, .8) * W, y: R(H * .55, H * .75), r: R(2, 4), vx: R(-60, 60), vy: R(-320, -160), a: 1, life: 1.4 };
      case 'debris': return { k: 'rock', x: R(.4, 1) * W, y: R(H * .45, H * .7), r: R(3, 8), vx: R(-260, 40), vy: R(-380, -150), a: 1, rot: R(0, 6), vr: R(-10, 10), life: 2 };
      default: return null;
    }
  };
  const RATE = { snow: 26, blizzard: 60, avalanche: 14, dust: 4, leaves: 3, confetti: 22, sparkle: 6, lights: 4, splash: 14, debris: 8 };
  const MAX = { snow: 140, blizzard: 220, avalanche: 60, dust: 26, leaves: 18, confetti: 120, sparkle: 26, lights: 22, splash: 60, debris: 40 };
  const acc = {};
  const firework = () => {
    const x = R(.15, .85) * W, y = R(.08, .38) * H, c = CONF[Math.floor(R(0, CONF.length))], n = 34;
    for (let i = 0; i < n; i++) { const a = (i / n) * 6.283, s = R(90, 200); parts.push({ k: 'spark', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: R(1.6, 3), a: 1, c, life: R(1, 1.6), age: 0 }); }
  };
  const step = (now) => {
    const dt = Math.min(.05, (now - (last || now)) / 1000); last = now; t += dt;
    ctx.clearRect(0, 0, W, H);
    for (const k of kinds) {
      if (k === 'fireworks') { boomT -= dt; if (boomT <= 0) { firework(); boomT = R(.5, 1.1); } continue; }
      if (!RATE[k]) continue;
      acc[k] = (acc[k] || 0) + RATE[k] * dt;
      const cur = parts.filter((p) => p.src === k).length;
      while (acc[k] >= 1) { acc[k] -= 1; if (cur < MAX[k]) { const p = spawn(k, false); if (p) { p.src = k; p.age = 0; parts.push(p); } } }
    }
    parts = parts.filter((p) => {
      p.age = (p.age || 0) + dt;
      if (p.life && p.age > p.life) return false;
      if (p.vx !== undefined) { p.x += p.vx * dt; p.y += p.vy * dt; }
      if (p.k === 'snow') p.x += Math.sin(t * 2 + (p.w || 0)) * 12 * dt;
      if (p.k === 'drop' || p.k === 'rock' || p.k === 'spark') p.vy += (p.k === 'spark' ? 90 : 700) * dt;
      if (p.rot !== undefined) p.rot += p.vr * dt;
      if (p.y > H + 80 || p.x > W + 120 || p.x < -120) return false;
      let a = p.a;
      if (p.k === 'sparkle' || p.k === 'bokeh') a = Math.max(0, Math.sin((p.age / p.life) * Math.PI)) * (p.k === 'bokeh' ? .45 : 1);
      if (p.k === 'spark' || p.k === 'puff' && p.life) a = p.a * (1 - p.age / p.life);
      ctx.globalAlpha = a;
      switch (p.k) {
        case 'snow': ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill(); break;
        case 'puff': { const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r); g.addColorStop(0, `rgba(${p.c},1)`); g.addColorStop(1, `rgba(${p.c},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill(); break; }
        case 'leaves': case 'confetti': case 'rock':
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.k === 'rock' ? '#ddd6c8' : p.c;
          if (p.k === 'leaves') { ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * .45, 0, 0, 6.283); ctx.fill(); } else if (p.k === 'rock') { ctx.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * .8); } else { ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); }
          ctx.restore(); break;
        case 'sparkle': { ctx.fillStyle = '#fff6c8'; const s = p.r * 2.2; ctx.beginPath(); ctx.moveTo(p.x, p.y - s); ctx.lineTo(p.x + p.r * .5, p.y); ctx.lineTo(p.x, p.y + s); ctx.lineTo(p.x - p.r * .5, p.y); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(p.x - s, p.y); ctx.lineTo(p.x, p.y + p.r * .5); ctx.lineTo(p.x + s, p.y); ctx.lineTo(p.x, p.y - p.r * .5); ctx.closePath(); ctx.fill(); break; }
        case 'bokeh': { const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r); g.addColorStop(0, `rgba(${p.c},1)`); g.addColorStop(1, `rgba(${p.c},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill(); break; }
        case 'drop': ctx.fillStyle = '#bfeaff'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill(); break;
        case 'spark': ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill(); break;
        default: break;
      }
      return true;
    });
    ctx.globalAlpha = 1;
    raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
  return {
    set(list) {
      kinds = list || []; parts = parts.filter((p) => p.k === 'spark');
      for (const k of kinds) { const n = Math.round((MAX[k] || 0) * (k === 'avalanche' || k === 'debris' || k === 'splash' ? .2 : .55)); for (let i = 0; i < n; i++) { const p = spawn(k, true); if (p) { p.src = k; p.age = p.life ? R(0, p.life) : 0; parts.push(p); } } }
      if (kinds.includes('fireworks')) { firework(); boomT = .4; }
    },
    stop() { cancelAnimationFrame(raf); },
  };
}

// riproduce un capitolo; restituisce una promise che si risolve alla fine o quando si salta
export function playStory(id) {
  const ch = STORY[id];
  if (!ch) return Promise.resolve();
  ch.scenes.forEach((sc) => { const im = new Image(); im.src = opts.SRC(sc.img); });
  return new Promise((done) => {
    const root = document.createElement('div');
    root.id = 'story';
    root.innerHTML = L`<div class="st-stage"></div><div class="st-rays"></div><canvas class="st-fx"></canvas>
      <div class="st-dots">${ch.scenes.map(() => '<i></i>').join('')}</div>
      <button class="st-skip">Salta ⏭</button>
      <div class="st-cap"></div>
      <div class="st-title"><img src="${opts.SRC('edt_title')}" alt=""><small>${ch.title}</small><b>${ch.name}</b></div>`;
    document.getElementById('app').appendChild(root);
    const stage = root.querySelector('.st-stage'), cap = root.querySelector('.st-cap'), dots = [...root.querySelectorAll('.st-dots i')];
    const fx = makeFx(root.querySelector('.st-fx'));
    // sequenza piatta di passi: [scena, battuta]
    const steps = [];
    ch.scenes.forEach((s, si) => {
      const ls = [];
      if (s.narr) ls.push({ who: null, t: s.narr.t, v: s.narr.v });
      (s.lines || []).forEach((l) => ls.push(l));
      ls.forEach((l, k) => steps.push({ si, first: k === 0, l }));
    });
    steps.push({ si: -1, first: true, l: { who: null, t: ch.end.t, v: ch.end.v, end: true } });
    let n = -1, timer = 0, audio = null, finished = false, curImg = null;
    const stopAudio = () => { if (audio) { try { audio.pause(); } catch { /* */ } audio = null; } };
    const finish = () => {
      if (finished) return; finished = true;
      clearTimeout(timer); stopAudio(); fx.stop();
      root.classList.add('out');
      setTimeout(() => { root.remove(); done(); }, 450);
    };
    const showScene = (s, si) => {
      dots.forEach((d, k) => d.classList.toggle('on', k <= si));
      const img = document.createElement('div');
      img.className = 'st-img cam-' + (s.cam || 'in');
      img.innerHTML = `<i style="background-image:${opts.I(s.img)}"></i>`;
      stage.appendChild(img);
      requestAnimationFrame(() => img.classList.add('show'));
      [...stage.children].slice(0, -2).forEach((e) => e.remove());
      curImg = img;
      const f = s.fx || [];
      root.classList.toggle('fx-shake', f.includes('shake'));
      root.classList.toggle('fx-shiver', f.includes('shiver'));
      root.classList.toggle('fx-sun', f.includes('sun'));
      root.classList.toggle('fx-night', f.includes('lights') || f.includes('fireworks'));
      fx.set(f);
    };
    const say = (l) => {
      const c = l.who && CHARS[l.who];
      cap.className = 'st-cap' + (c ? '' : ' narr');
      cap.innerHTML = c ? `<div class="st-av" style="background-image:${opts.I(c.img)}"></div><div><b>${c.name}</b><p>${l.t}</p></div>`
        : `<div><p class="st-narr${l.end ? ' st-end' : ''}">${l.t}</p></div>`;
      void cap.offsetWidth; cap.classList.add('in');
      if (c && curImg) { curImg.classList.remove('punch'); void curImg.offsetWidth; curImg.classList.add('punch'); }
      const after = l.end ? finish : next;
      clearTimeout(timer); timer = setTimeout(after, 3200 + l.t.length * 50);
      if (l.v && opts.canVoice()) {
        stopAudio();
        try {
          const a = opts.voiceEl(l.v); audio = a;
          a.play().catch(() => {});
          opts.duck(5);
          const setDur = () => { if (audio === a && isFinite(a.duration) && a.duration > 0) { clearTimeout(timer); timer = setTimeout(after, Math.max(2400, a.duration * 1000 + (l.end ? 1600 : 900))); } };
          if (a.readyState >= 1) setDur(); else a.addEventListener('loadedmetadata', setDur);
        } catch { /* niente */ }
      }
    };
    const next = () => {
      if (finished) return;
      n++;
      if (n >= steps.length) { finish(); return; }
      const st = steps[n];
      if (st.l.end) { root.querySelector('.st-skip').textContent = L`Gioca ▶`; root.classList.add('ending'); }
      if (st.first && st.si >= 0) showScene(ch.scenes[st.si], st.si);
      say(st.l);
    };
    root.querySelector('.st-skip').onclick = (e) => { e.stopPropagation(); opts.click(); finish(); };
    root.onclick = () => { opts.click(); clearTimeout(timer); stopAudio(); next(); };
    // cartello del capitolo, poi la prima scena
    setTimeout(() => { root.querySelector('.st-title').classList.add('gone'); next(); }, 2200);
  });
}
