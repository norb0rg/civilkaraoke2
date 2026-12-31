// Added in this repo: how Chimera sings Swedish.
//
// Chimera has no Swedish of its own. Its English skips å, ä and ö, so Swedish came out as nonsense. Its Finnish
// says every letter as it is written, and has å, ä and ö, which is close. So a Swedish song is sung as Finnish,
// and the words that are not said as they are written are first spelled the way they sound: "ljuset" becomes
// "juset". Only the voice gets that spelling. The words on the screen stay as they are.
//
// A word that sounds wrong can be put in WORDS below: on the left as it is written, on the right as it sounds.
// Write š for the sound at the start of "sjö" and "tjugo".

// Words that are common in Swedish songs and are not English words. They tell which songs are Swedish.
const COMMON = new Set("och jag är att det som inte ska på för från ett mig dig sig av när".split(" "));

const WORDS = {
  och: "ok", jag: "ja", det: "de", de: "dom", dem: "dom", mig: "mej", dig: "dej", sig: "sej", säger: "säjer",
  kilo: "kilo", idag: "ida", bror: "brur", mor: "mur", stor: "stur", god: "gud", blod: "blud",
  // the English words in Clown
  clown: "klaun", "clownin": "klaunin", around: "eraund",
};

const lettersOf = text => text.normalize("NFC").toLowerCase().replace(/[^\p{L}]/gu, "");

// lines: the song's lines, each with its syllables, as Chimera's player reads them
export function isSwedish(lines) {
  const words = [""];
  for (const line of lines) for (const s of line.syllables) { words[words.length - 1] += s.text; if (!s.joined) words.push(""); }
  const all = words.map(lettersOf).filter(Boolean), swedish = all.filter(w => COMMON.has(w) || /[åäö]/.test(w));
  return swedish.length >= 3 && swedish.length / all.length > .1;
}

// One word, spelled so that Chimera's Finnish says it roughly as in Swedish
export function asSung(word) {
  const w = lettersOf(word);
  if (Object.hasOwn(WORDS, w)) return WORDS[w];
  return w
    .replace(/^(stj|skj|sj|tj|kj|sch|ch)/, "š")
    .replace(/^sk(?=[eiyäö])/, "š")
    .replace(/^k(?=[eiyäö])/, "š")
    .replace(/^(dj|gj|hj|lj)/, "j")
    .replace(/^g(?=[eiyäö])/, "j")
    .replace(/genom/, "jenom")
    .replace(/gent$/, "šent")
    .replace(/(.)tion/, "$1šon")
    .replace(/igt$/, "it")
    .replace(/ord(?=$|en$|et$)/, "urd")
    .replace(/^([^aeiouyåäö]+)o$/, "$1u")
    .replace(/ck/g, "kk").replace(/ch/g, "k")
    .replace(/c(?=[eiyäö])/g, "s").replace(/c/g, "k")
    .replace(/z/g, "s").replace(/w/g, "v");
}
