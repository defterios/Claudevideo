import React from 'react';
import {SCENES19} from './scenes';
import {Data, EpisodeTall, Text} from '../v8/Episode';
import dataEn from './data.json';
import dataBdy from './data_bdy.json';

/** Episode 19 (FINALE) — "He Is Risen!" (Mark 16). TikTok only, English + Bidayuh Bau. */
type Lang = 'en' | 'bdy';
const DATA: Record<Lang, Data> = {en: dataEn as unknown as Data, bdy: dataBdy as unknown as Data};
const TXT: Record<Lang, Text> = {
  en: {ep: 'EPISODE 19 · FINALE', title: ['HE IS', 'RISEN!'], ref: 'MARK 16', follow: 'Thank you for watching ♥', voice: 'v26/voice.mp3', bed: 'v26/bed.mp3'},
  bdy: {ep: 'EPISOD 19 · PIOBUO', title: ['MOKAT', 'IDIP BAUH!'], ref: 'MARK 16', follow: 'Trima kasih ♥', voice: 'v26/voice_bdy.mp3', bed: 'v26/bed_bdy.mp3'},
};
export const RISEN_DUR = DATA.en.duration;
export const RISEN_DUR_BDY = DATA.bdy.duration;
export const RisenTall: React.FC<{bed: number; lang?: Lang}> = ({bed, lang = 'en'}) => <EpisodeTall bed={bed} D={DATA[lang]} X={TXT[lang]} scenes={SCENES19} room />;
