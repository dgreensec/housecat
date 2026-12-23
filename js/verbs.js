// The five things a cat can do. Each one covers several of the chapters' own actions, so picking the
// right one is part of the puzzle. No DOM here, like the other rules.
{
const NK = globalThis.NK ||= {};

// does: the actions it covers. no: what the cat thinks when there is nothing of the kind to do.
const VERBS = [
  { id: 'sniff', name: 'Sniff', say: 'Sniff', does: ['look'], no: ['Smells right. Sniffing it won’t get it done, though. Believe me, I’ve tried.'] },
  { id: 'meow', name: 'Meow', say: 'Meow at', does: ['meow', 'ask'], no: ['I told it everything. It did not care.', 'MEOW. ...Nothing. Rude.', 'We’re not on speaking terms.', 'A wonderful listener. Terrible at answering.'] },
  { id: 'paw', name: 'Paw', say: 'Paw at', does: ['open', 'take', 'dig', 'drink', 'go', 'scratch', 'back', 'plug', 'turn', 'weigh', 'note', 'read', 'photo', 'unwind', 'reach', 'listen'], no: ['Pat. Pat pat. Nothing.', 'Pat pat. Riveting. It does nothing.', 'It does not open, move or come off. I checked.'] },
  { id: 'shove', name: 'Shove', say: 'Shove', does: ['push'], no: ['It won’t budge. I’ll remember this.', 'I shoved it. It’s still there. Embarrassing for one of us.', 'Not everything can go on the floor. Yet.', 'Oh, good. It’s heavy. Thanks for the warning.'] },
  { id: 'pounce', name: 'Pounce', say: 'Pounce on', does: ['leap', 'bounce', 'enter', 'lie', 'lap', 'sit', 'swing', 'block', 'eat', 'bite', 'grab'], no: ['I measured it with my eyes. No.', 'Throw myself at THAT? In this coat?', 'I wiggled. I thought about it. I stopped.'] },
];

// Does the verb to the thing, or walks over and finds out that it can't. n: how many times that has happened.
function tryVerb(story, spot, verb, n = 0) {
  const can = story.verbs(spot).find(a => verb.does.includes(a.id));
  if (can) story.act(spot, can.id); else story.approach(spot, () => story.think(verb.no[n % verb.no.length]));
  return !!can;
}

// "Mug of tea" is "the mug of tea" halfway through a sentence.
const the = name => (/^(the|an?|my|her|his|one|five|under) /i.test(name) ? '' : 'the ') + (/^[A-Z][a-z ]/.test(name) ? name[0].toLowerCase() + name.slice(1) : name);

// What the line says: "Paw at the box", "Use the bell on the box", but "Paw under the sofa".
const phrase = (say, thing) => (/^under /.test(thing) ? `${say.replace(/ (at|on)$/, '')} ${thing}` : `${say} ${thing}`);

Object.assign(NK, { VERBS, tryVerb, the, phrase });
}
