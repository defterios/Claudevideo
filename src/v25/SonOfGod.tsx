import React from 'react';
import {SCENES18} from './scenes';
import {Data, EpisodeTall, Text} from '../v8/Episode';
import dataEn from './data.json';
import dataBdy from './data_bdy.json';

/** Episode 18 — "Son of God" (Mark 15). TikTok only, English + Bidayuh Bau. */
type Lang = 'en' | 'bdy';
const DATA: Record<Lang, Data> = {en: dataEn as unknown as Data, bdy: dataBdy as unknown as Data};
const TXT: Record<Lang, Text> = {
  en: {ep: 'EPISODE 18', title: ['SON', 'OF GOD'], ref: 'MARK 15', follow: 'Follow for the final part →', voice: 'v25/voice.mp3', bed: 'v25/bed.mp3'},
  bdy: {ep: 'EPISOD 18', title: ['ONAK', 'TOPA'], ref: 'MARK 15', follow: 'Nuna koih suo piobuo eh →', voice: 'v25/voice_bdy.mp3', bed: 'v25/bed_bdy.mp3'},
};
export const SOG_DUR = DATA.en.duration;
export const SOG_DUR_BDY = DATA.bdy.duration;
export const SonOfGodTall: React.FC<{bed: number; lang?: Lang}> = ({bed, lang = 'en'}) => <EpisodeTall bed={bed} D={DATA[lang]} X={TXT[lang]} scenes={SCENES18} room />;
