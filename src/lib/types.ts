export const labels = [
	'hobbies',
	'speech',
	'programing',
	'game',
	'hardware',
	'client',
	'server',
	'concept',
	'library',
	'remote',
	'onsite',
] as const;

export const roles = ['frontend', 'backend', 'techlead', 'management'] as const;

export type Role = typeof roles[number];

interface BaseData {
	name: string;
	note?: string;
	start: Date;
	end?: Date;
	span?: string;
	labels?: string[];
	score: Record<Role, number>;
}

// The string literals of the labels array, not the array's keys (indices and
// array methods). `keyof typeof labels` would type Label as '0' | '1' | ... .
export type Label = typeof labels[number];

export interface CompanyData extends BaseData {
	role?: string;
	bullets?: string[];
}

export interface ProjectData extends BaseData {
	company?: CompanyData;
}

export interface SkillData extends BaseData {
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
	labels?: string[];
}
