import React from 'react';
import {SCENES17} from './scenes';
import {Data, EpisodeTall, Text} from '../v8/Episode';
import dataEn from './data.json';
import dataBdy from './data_bdy.json';

/** Episode 17 — "Not My Will" (Mark 14). TikTok only, English + Bidayuh Bau. */
type Lang = 'en' | 'bdy';
const DATA: Record<Lang, Data> = {en: dataEn as unknown as Data, bdy: dataBdy as unknown as Data};
const TXT: Record<Lang, Text> = {
  en: {ep: 'EPISODE 17', title: ['NOT', 'MY WILL'], ref: 'MARK 14', follow: 'Follow for Part 18 →', voice: 'v24/voice.mp3', bed: 'v24/bed.mp3'},
  bdy: {ep: 'EPISOD 17', title: ['DE RAAN', 'INGAN'], ref: 'MARK 14', follow: 'Nuna koih suo Part 18 →', voice: 'v24/voice_bdy.mp3', bed: 'v24/bed_bdy.mp3'},
};
export const NMW_DUR = DATA.en.duration;
export const NMW_DUR_BDY = DATA.bdy.duration;
export const NotMyWillTall: React.FC<{bed: number; lang?: Lang}> = ({bed, lang = 'en'}) => <EpisodeTall bed={bed} D={DATA[lang]} X={TXT[lang]} scenes={SCENES17} room />;
