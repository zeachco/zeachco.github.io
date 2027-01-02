<script lang="ts">
	import type { CompanyData } from '$lib/types';
	import Label from '../micro/Label.svelte';
	import { formatDuration } from '$lib/utilities/date';

	export let small = false;
	export let open = false;

	export let company: CompanyData;

	let experienceTime = '';

	if (company.start) {
		const start = new Date(company.start);
		const end = company.end ? new Date(company.end) : new Date();
		const [year, month] = start.toISOString().split('-');
		const [yearEnd, monthEnd] = end.toISOString().split('-');
		const duration = formatDuration(start, end);
		experienceTime = `${year}-${month} to ${yearEnd}-${monthEnd} (${duration})`;
	}

	let notes = '';
	if (!small && company.note) {
		notes = company.note;
	}

	const bullets = !small ? company.bullets ?? [] : [];

	const labels = company.labels || [];
</script>

<details {open}>
	<summary>
		{#if company.url}
			<a href={company.url} target="_blank" rel="noopener">{company.name}</a>
		{:else}
			{company.name}
		{/if}
		<small>{experienceTime}</small>
	</summary>
	<span class="labels no-print">
		{#each labels as label}
			<Label name={label} />
		{/each}
	</span>
	{#if bullets.length}
		<ul>
			{#each bullets as b}<li>{b}</li>{/each}
		</ul>
	{:else if notes}
		<p>{notes}</p>
	{/if}
</details>
