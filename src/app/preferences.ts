import { isLanguage, type Language } from './languages';
export { translate, type Language } from './languages';
export type Model = 'basic' | 'advanced' | 'rover';
export type Profile = {
  farm: string; crop: string; pincode: string; device: string; secondDevice: string;
  language: Language; model: Model; source: 'demo' | 'live'; theme: 'light' | 'dark';
  wakePhrase: boolean;
};

const defaults: Profile = {
  farm: '', crop: '', pincode: '', device: '', secondDevice: '', language: 'hi',
  model: 'basic', source: 'demo', theme: 'light',
  wakePhrase: false,
};

export function readProfile(): Profile {
  try {
    const stored = JSON.parse(localStorage.getItem('enviroos.react.profile') || '{}');
    const profile = { ...defaults, ...stored };
    return { ...profile, language: isLanguage(profile.language) ? profile.language : defaults.language };
  } catch {
    return { ...defaults };
  }
}

export function saveProfile(profile: Profile) {
  localStorage.setItem('enviroos.react.profile', JSON.stringify(profile));
}

