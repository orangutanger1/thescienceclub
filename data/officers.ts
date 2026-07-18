import type { Officer } from './types';

const p = (n: string) => `/images/officers/${n}.jpg`;

export const officers: Officer[] = [
  { name: 'Aiden Wu', roles: ['CEO'], photo: p('aiden-wu') },
  { name: 'Jiayou He', roles: ['COO', 'President, Earth Science Club'], photo: p('jiayou-he') },
  { name: 'Ryan Jian', roles: ['COO', 'President, Biomedical Engineering Group'], photo: p('ryan-jian') },
  { name: 'Scarlett Cheng', roles: ['CMO', 'President, Psychology Research Group'], photo: p('scarlett-cheng') },
  { name: 'Eason Xu', roles: ['CAO'], photo: p('eason-xu') },
  { name: 'Simon Li', roles: ['CFO'], photo: p('simon-li') },
  { name: 'Joyce Zhang', roles: ['President, AI Research Group', 'Climate Change Task Force'], photo: p('joyce-zhang') },
  { name: 'Lucas Fan', roles: ['President, Astrophysics Club'], photo: p('lucas-fan') },
  { name: 'Nicolette Yang', roles: ['President, Bio Agents', 'Climate Change Task Force'], photo: p('nicolette-yang') },
  { name: 'Raymond Shi', roles: ['President, Psychology Research Group'], photo: p('raymond-shi') },
  { name: 'Cindy Zhou', roles: ['President, AI Life Guardian'], photo: p('cindy-zhou') },
  { name: 'Alex Zuo', roles: ['President, Genome Editing & Genetic Engineering'], photo: p('alex-zuo') },
  { name: 'Ruben Jing', roles: ['President, Biomedical Engineering Group'], photo: p('ruben-jing') },
  { name: 'Kaihan Yang', roles: ['President, Young Aerospace Engineers Society'], photo: p('kaihan-yang') },
  { name: 'Logan Chiou', roles: ['President, AI Robotics'], photo: p('logan-chiou') },
  { name: 'Iris Chiou', roles: ['President, Anti-Aging Research Group'], photo: p('iris-chiou') },
  { name: 'David Wang', roles: ['President, Bio Agents'], photo: p('david-wang') },
  { name: 'Junyi Gao', roles: ['President, Bio Agents'], photo: p('junyi-gao') },
  { name: 'Bella Liu', roles: ['President, Psychology Research Group'], photo: p('bella-liu') },
];
