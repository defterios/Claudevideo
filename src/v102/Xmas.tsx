import React from 'react';
import {scenesXmas} from './scenes';
import {Data, EpisodeTall, Text} from '../v8/Episode';
import dataEn from './data.json';
import dataBdy from './data_bdy.json';

/** Special 3 — "Why Christmas? Why December 25?" TikTok only, English + Bidayuh Bau. Joyful gold line art → Christmas colours. */
type Lang = 'en' | 'bdy';
const DATA: Record<Lang, Data> = {en: dataEn as unknown as Data, bdy: dataBdy as unknown as Data};
const TXT: Record<Lang, Text> = {
  en: {ep: 'SPECIAL 3', title: ['MERRY', 'CHRISTMAS!'], ref: 'WHY DECEMBER 25?', follow: 'Share with someone you love →', voice: 'v102/voice.mp3', bed: 'v102/bed.mp3'},
  bdy: {ep: 'SPECIAL 3', title: ['MERRY', 'CHRISTMAS!'], ref: 'ONI WAT 25 ONUBURAN 12?', follow: 'Sa Topa ogi duoh ingan →', voice: 'v102/voice_bdy.mp3', bed: 'v102/bed_bdy.mp3'},
};
const SC = {en: scenesXmas('en'), bdy: scenesXmas('bdy')};
export const XMAS_DUR = DATA.en.duration;
export const XMAS_DUR_BDY = DATA.bdy.duration;
export const XmasTall: React.FC<{bed: number; lang?: Lang}> = ({bed, lang = 'en'}) => <EpisodeTall bed={bed} D={DATA[lang]} X={TXT[lang]} scenes={SC[lang]} room />;
