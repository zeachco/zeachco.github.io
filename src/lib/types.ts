// The label vocabulary shared by every data file. It lists exactly the
// labels the data uses (the old list carried a 'programing' typo and missed
// eight real ones), and the data fields are typed with `Label` below, so a
// typo or an undefined label fails `bun run check` instead of shipping.
export const labels = [
	'ai',
	'client',
	'data',
	'domain',
	'framework',
	'game',
	'hobbies',
	'language',
	'llm',
	'library',
	'platform',
	'programming',
	'server',
] as const;

export const roles = ['frontend', 'backend', 'techlead', 'management'] as const;

export type Role = typeof roles[number];

interface BaseData {
	name: string;
	note?: string;
	start: Date;
	end?: Date;
	span?: string;
	labels?: Label[];
}

// Data that carries a per-role score. Trainings have no score, so they
// extend BaseData directly instead.
interface ScoredData extends BaseData {
	score: Record<Role, number>;
}

// The string literals of the labels array, not the array's keys (indices and
// array methods). `keyof typeof labels` would type Label as '0' | '1' | ... .
export type Label = typeof labels[number];

export interface CompanyData extends ScoredData {
	role?: string;
	bullets?: string[];
	url?: string;
}

export interface ProjectData extends ScoredData {
	company?: CompanyData;
}

export interface SkillData extends ScoredData {
	percent: number;
	softskill?: boolean;
	peak_date?: Date;
	projects?: ProjectData;
}

export interface TrainingData extends BaseData {
	language?: string;
}

export interface Contact {
	name: string;
	phone: string;
	email: string;
	labels?: Label[];
}
