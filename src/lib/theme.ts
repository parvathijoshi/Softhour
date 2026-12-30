import type { EventCategory, MoodKey, SkyMood, Theme, TileColorKey } from '../types';

export interface TilePalette {
  bg1: string;
  bg2: string;
  fg: string;
  accent: string;
}

export const TILE_COLOR_ORDER: TileColorKey[] = [
  'ocean',
  'ember',
  'iris',
  'sage',
  'cocoa',
  'moss',
  'rose',
  'orchid',
  'plum',
  'ink',
  'apricot',
  'dusk',
  'clay',
  'berry',
];

export const TILE_PALETTES: Record<Theme, Record<TileColorKey, TilePalette>> = {
  plum: {
    ocean: { bg1: '#2c3b57', bg2: '#222d45', fg: '#e8eef9', accent: '#8fb4f0' },
    ember: { bg1: '#48302a', bg2: '#35221e', fg: '#f7e8de', accent: '#f0a784' },
    iris: { bg1: '#383264', bg2: '#2a254f', fg: '#ebe7fc', accent: '#b3a6f5' },
    sage: { bg1: '#33453d', bg2: '#26362f', fg: '#e5f1e8', accent: '#9bceb0' },
    cocoa: { bg1: '#473627', bg2: '#35271b', fg: '#f6eadc', accent: '#e6b980' },
    moss: { bg1: '#3e4527', bg2: '#2f351c', fg: '#eff2dc', accent: '#c3d47f' },
    rose: { bg1: '#4d3041', bg2: '#3b2332', fg: '#f9e7f0', accent: '#ecaecb' },
    orchid: { bg1: '#46316c', bg2: '#352353', fg: '#f2e9fd', accent: '#cfa9f5' },
    plum: { bg1: '#412b4f', bg2: '#311e3e', fg: '#f4e9f9', accent: '#d9a8e8' },
    ink: { bg1: '#2e3747', bg2: '#232b39', fg: '#e7edf5', accent: '#9fc0e8' },
    apricot: { bg1: '#4e3629', bg2: '#3b281e', fg: '#fcebe0', accent: '#f4b386' },
    dusk: { bg1: '#31375c', bg2: '#252a48', fg: '#e9ecfb', accent: '#a6b0f2' },
    clay: { bg1: '#4c3032', bg2: '#382324', fg: '#f9e8e5', accent: '#ef9f94' },
    berry: { bg1: '#4b2a45', bg2: '#381f33', fg: '#f9e7f3', accent: '#ef9bc9' },
  },
  light: {
    ocean: { bg1: '#e4edfb', bg2: '#d3e1f8', fg: '#243653', accent: '#4d7fd0' },
    ember: { bg1: '#f9e7dc', bg2: '#f2d5c4', fg: '#553329', accent: '#c46a45' },
    iris: { bg1: '#eae6fc', bg2: '#d9d3f8', fg: '#332a66', accent: '#6b5bc9' },
    sage: { bg1: '#e3f0e6', bg2: '#cee4d5', fg: '#284237', accent: '#4e8a6b' },
    cocoa: { bg1: '#f5e9db', bg2: '#ead6bf', fg: '#4d3625', accent: '#a9743f' },
    moss: { bg1: '#eef1dd', bg2: '#dfe6c3', fg: '#3d4622', accent: '#788d3a' },
    rose: { bg1: '#fae7ef', bg2: '#f2d2e0', fg: '#5b3046', accent: '#c4658f' },
    orchid: { bg1: '#f1e8fc', bg2: '#e3d3f8', fg: '#482f6d', accent: '#9568cf' },
    plum: { bg1: '#f3e9f8', bg2: '#e6d5f0', fg: '#482a5a', accent: '#9a5fb5' },
    ink: { bg1: '#e6ebf2', bg2: '#d3dce9', fg: '#2a3647', accent: '#52749e' },
    apricot: { bg1: '#fdecdf', bg2: '#f7d9c3', fg: '#5c3823', accent: '#d17f4a' },
    dusk: { bg1: '#e7eaf9', bg2: '#d5dbf5', fg: '#2d3260', accent: '#5b68c4' },
    clay: { bg1: '#f9e6e3', bg2: '#f1d2cc', fg: '#582f2c', accent: '#c26157' },
    berry: { bg1: '#f9e5f2', bg2: '#f0d0e4', fg: '#582b49', accent: '#bf5994' },
  },
};

export interface SkyPalette {
  sky: [string, string, string, string, string];
  hillFar: string;
  hillMid: string;
  hillNear: string;
  lakeTop: string;
  lakeBottom: string;
  meadowTop: string;
  meadowBottom: string;
  tree: string;
  cabin: string;
  roof: string;
  window: string;
  cloud: string;
  cloudShade: string;
  celestial: string;
  glow: string;
  starOpacity: number;
}

export const SKY_PALETTES: Record<Theme, Record<SkyMood, SkyPalette>> = {
  plum: {
    morning: {
      sky: ['#3a336f', '#6b4f97', '#ba6b95', '#f09a86', '#f9c79b'],
      hillFar: '#b06f9d',
      hillMid: '#7a4f8c',
      hillNear: '#4e3670',
      lakeTop: '#f4b39e',
      lakeBottom: '#a8669b',
      meadowTop: '#2c4a4a',
      meadowBottom: '#1a3336',
      tree: '#2a2148',
      cabin: '#30234b',
      roof: '#211834',
      window: '#ffd489',
      cloud: '#f8cfc0',
      cloudShade: '#e0a3b0',
      celestial: '#ffe1b0',
      glow: '#ffb98a',
      starOpacity: 0.25,
    },
    day: {
      sky: ['#38367b', '#6056a2', '#aa639b', '#e88b93', '#f7b78f'],
      hillFar: '#a96aa3',
      hillMid: '#77518f',
      hillNear: '#4b3770',
      lakeTop: '#f2b49f',
      lakeBottom: '#9c609b',
      meadowTop: '#2b4b4c',
      meadowBottom: '#1a3438',
      tree: '#291f47',
      cabin: '#2f244c',
      roof: '#201837',
      window: '#ffd489',
      cloud: '#f9d3c6',
      cloudShade: '#dca6b6',
      celestial: '#ffe6bd',
      glow: '#ffc194',
      starOpacity: 0,
    },
    dusk: {
      sky: ['#3a3379', '#63478f', '#a25896', '#e2808f', '#f7b184'],
      hillFar: '#b06a9c',
      hillMid: '#7b4d8a',
      hillNear: '#4c3468',
      lakeTop: '#f0ab9f',
      lakeBottom: '#9a5f9d',
      meadowTop: '#264a49',
      meadowBottom: '#173336',
      tree: '#2b2149',
      cabin: '#33244c',
      roof: '#231936',
      window: '#ffd489',
      cloud: '#f7c9bd',
      cloudShade: '#d998ac',
      celestial: '#ffe0b2',
      glow: '#ffae86',
      starOpacity: 0.35,
    },
    night: {
      sky: ['#141230', '#221d4a', '#3a2c66', '#5e3f7d', '#96608e'],
      hillFar: '#5c4484',
      hillMid: '#44336c',
      hillNear: '#2f2454',
      lakeTop: '#8d5f96',
      lakeBottom: '#4e3a78',
      meadowTop: '#1c3a42',
      meadowBottom: '#10252d',
      tree: '#1c1638',
      cabin: '#241b3f',
      roof: '#181130',
      window: '#ffd489',
      cloud: '#6d5894',
      cloudShade: '#54427c',
      celestial: '#f7e6c8',
      glow: '#cfc3ff',
      starOpacity: 1,
    },
  },
  light: {
    morning: {
      sky: ['#5868b4', '#878dd2', '#d3a5c8', '#f4b9a4', '#fbdcb9'],
      hillFar: '#a99bd6',
      hillMid: '#8580c0',
      hillNear: '#6262a2',
      lakeTop: '#fbe0c8',
      lakeBottom: '#b6a0d6',
      meadowTop: '#6d9d85',
      meadowBottom: '#4a806d',
      tree: '#4a4d86',
      cabin: '#5a4680',
      roof: '#41305f',
      window: '#ffe2a0',
      cloud: '#ffe8dc',
      cloudShade: '#e9c3d2',
      celestial: '#fff1d0',
      glow: '#ffd0a6',
      starOpacity: 0,
    },
    day: {
      sky: ['#4c6ab6', '#7991d3', '#b9b1dd', '#f0c2b8', '#fbe2c2'],
      hillFar: '#9aa6d8',
      hillMid: '#7a88c4',
      hillNear: '#5a67a6',
      lakeTop: '#fde5cb',
      lakeBottom: '#b3b4e0',
      meadowTop: '#6fa189',
      meadowBottom: '#498370',
      tree: '#3f4d86',
      cabin: '#4f4379',
      roof: '#382c5c',
      window: '#ffe2a0',
      cloud: '#fff0e6',
      cloudShade: '#ead0d6',
      celestial: '#fff3d6',
      glow: '#ffdab0',
      starOpacity: 0,
    },
    dusk: {
      sky: ['#4b4494', '#7855a3', '#b96a9e', '#e88d90', '#f8b88e'],
      hillFar: '#b98ac2',
      hillMid: '#8d69b0',
      hillNear: '#644a94',
      lakeTop: '#f9c4ac',
      lakeBottom: '#a878bd',
      meadowTop: '#4f8478',
      meadowBottom: '#32665f',
      tree: '#3a3168',
      cabin: '#4c3a74',
      roof: '#33254f',
      window: '#ffe2a0',
      cloud: '#fcd4c8',
      cloudShade: '#e0a9bd',
      celestial: '#ffebc4',
      glow: '#ffc09a',
      starOpacity: 0.3,
    },
    night: {
      sky: ['#1e2252', '#34306f', '#55438f', '#86609f', '#b47f9f'],
      hillFar: '#6a5c9e',
      hillMid: '#504686',
      hillNear: '#383266',
      lakeTop: '#b58ab2',
      lakeBottom: '#635194',
      meadowTop: '#33636a',
      meadowBottom: '#1f474e',
      tree: '#241f4e',
      cabin: '#33285a',
      roof: '#211a3f',
      window: '#ffe2a0',
      cloud: '#7d70ae',
      cloudShade: '#615490',
      celestial: '#fff3d8',
      glow: '#d8ccff',
      starOpacity: 1,
    },
  },
};

export interface BookCoverStyle {
  from: string;
  to: string;
  accent: string;
  ink: string;
}

export const BOOK_COVERS: BookCoverStyle[] = [
  { from: '#5d7f6a', to: '#3a5a4e', accent: '#f2d9a6', ink: '#fdf6e7' },
  { from: '#dc9163', to: '#b35c44', accent: '#ffe7c2', ink: '#fff8ee' },
  { from: '#6b4a86', to: '#412c60', accent: '#f0b98c', ink: '#fbf3fb' },
  { from: '#3f6aa6', to: '#28467b', accent: '#f6cf9a', ink: '#f4f8ff' },
  { from: '#7f8d49', to: '#566331', accent: '#f6e3a1', ink: '#fcf9e8' },
  { from: '#a0563a', to: '#6c3323', accent: '#f4c095', ink: '#fdf1e6' },
  { from: '#b9657f', to: '#853e5b', accent: '#fad7a8', ink: '#fff1f5' },
  { from: '#3c4a63', to: '#252f44', accent: '#f0b98c', ink: '#f1f5fb' },
];

export const EVENT_STYLES: Record<
  EventCategory,
  { label: string; colorKey: TileColorKey }
> = {
  calm: { label: 'Calm', colorKey: 'sage' },
  together: { label: 'Together', colorKey: 'rose' },
  work: { label: 'Work', colorKey: 'ocean' },
  care: { label: 'Care', colorKey: 'apricot' },
  fun: { label: 'Fun', colorKey: 'orchid' },
  admin: { label: 'Admin', colorKey: 'ink' },
};

export const EVENT_CATEGORY_ORDER: EventCategory[] = [
  'calm',
  'together',
  'work',
  'care',
  'fun',
  'admin',
];

export const MOODS: { key: MoodKey; label: string }[] = [
  { key: 'radiant', label: 'Radiant' },
  { key: 'calm', label: 'Calm' },
  { key: 'okay', label: 'Okay' },
  { key: 'tender', label: 'Tender' },
  { key: 'weary', label: 'Weary' },
];
