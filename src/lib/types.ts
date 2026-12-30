export type Lang = 'ar' | 'en';
export type LinkType = 'social' | 'cv' | 'work' | 'code' | 'site' | 'article' | 'other';
export type Status = 'live' | 'trial' | 'delivered' | 'stopped';

export interface LinkItem { type: LinkType; name_ar: string; name_en: string; url: string; show: boolean }
export interface Project {
  id: string; name_ar: string; name_en: string; brief_ar: string; brief_en: string;
  url: string; status: Status; kind: 'normal' | '3d'; img: string; show: boolean;
}
export interface Fact { value: string; text_ar: string; text_en: string; show: boolean }
export interface About { title_ar: string; title_en: string; text_ar: string; text_en: string; show: boolean }
export interface Content {
  email: string; whatsapp: string; photo: string;
  links: LinkItem[]; projects: Project[]; facts: Fact[]; about: About[];
}
