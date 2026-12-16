<script lang="ts">
	import './app.css';
	import { localStore } from './lib/localStore.svelte';
	import {
		subjects,
		YEARS,
		defaultPlans,
		defaultStatuses,
		activeTransitionOverrides,
		type PlanName,
		type Requirement,
		type Rule,
		type Status,
		type Subject
	} from './lib/subjects';
	import * as htmlToImage from 'html-to-image';
	import { tick } from 'svelte';

	const LINKS = {
		plan: 'https://faud.unc.edu.ar/wp-content/blogs.dir/3/files/sites/3/ANEXO-I-IF-2026-00662846-UNC-CPCFAUD.pdf',
		equivalencias:
			'https://digesto.unc.edu.ar/bitstream/handle/123456789/644816/IF-2026-00816556-UNC-SA%23FAUD.pdf?sequence=2&isAllowed=y',
		correlatividades:
			'https://digesto.unc.edu.ar/bitstream/handle/123456789/646268/IF-2026-00897980-UNC-SA%23FAUD.pdf?sequence=2&isAllowed=y',
		feedback: 'https://forms.gle/ZECrjGEngpm9F2yN6'
	};

	const statuses = localStore<Record<number, Status>>('statuses', defaultStatuses());
	const plans = localStore<Record<number, PlanName>>('plans', { ...defaultPlans });

	let modalVisible = $state(false);

	const byId = new Map(subjects.map((s) => [s.id, s]));

	// Correlatividades flexibilizadas de la transición que siguen vigentes este año.
	// Vencen solas según la fecha (ver transitionOverrides en subjects.ts).
	const transition = activeTransitionOverrides();
	const transitionUntil = Math.max(0, ...[...transition.values()].map((o) => o.until));

	const statusOf = (id: number): Status => statuses.value[id] ?? 'normal';

	const reset = () => {
		statuses.value = defaultStatuses();
		plans.value = { ...defaultPlans };
	};

	function toggleStatus(id: number) {
		const current = statusOf(id);
		const next: Status =
			current === 'normal' ? 'regular' : current === 'regular' ? 'approved' : 'normal';
		statuses.value = { ...statuses.value, [id]: next };
	}

	function approveYear(year: number) {
		const next = { ...statuses.value };
		subjects.filter((s) => s.year <= year).forEach((s) => (next[s.id] = 'approved'));
		statuses.value = next;
	}

	function togglePlan(year: number) {
		plans.value = { ...plans.value, [year]: plans.value[year] === 2007 ? 2026 : 2007 };
	}

	// ───────── Correlatividades ─────────

	const meets = (status: Status, required: Requirement['requiredStatus']) =>
		required === 'regular' ? status !== 'normal' : status === 'approved';

	const SMALL_WORDS = new Set(['de', 'la', 'las', 'el', 'y', 'a', 'al', 'en', 'del', 'e', 'o']);
	function prettyName(name: string) {
		return name
			.toLowerCase()
			.split(' ')
			.map((w, i) => (i > 0 && SMALL_WORDS.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1)))
			.join(' ')
			.replace(/\bIi\b/g, 'II')
			.replace(/\bIii\b/g, 'III')
			.replace(/\bIv\b/g, 'IV');
	}

	const label = (r: Requirement['requiredStatus']) => (r === 'regular' ? '(R)' : '(A)');

	function checkRule(rule: Rule, subject: Subject, requirements: Requirement[]): string | null {
		const required = rule.requiredStatus;
		switch (rule.type) {
			case 'minInYear': {
				const excluded = new Set([subject.id, ...requirements.map((r) => r.subjectId)]);
				// Las materias de "4º ó 5º año" (Optativas, PPS, Topografía) cuentan tanto
				// para 4º como para 5º año.
				const inYear = (s: Subject) =>
					s.flexible ? rule.year === 4 || rule.year === 5 : s.year === rule.year;
				const pool = subjects.filter((s) => inYear(s) && !excluded.has(s.id));
				const ok = pool.filter((s) => meets(statusOf(s.id), required)).length;
				return ok >= rule.count
					? null
					: `${rule.count} materias de ${rule.year}º año ${label(required)} (tenés ${ok})`;
			}
			case 'allInYears': {
				const pending = subjects.filter(
					(s) => rule.years.includes(s.year) && s.id !== subject.id && !meets(statusOf(s.id), required)
				).length;
				const years = rule.years.map((y) => `${y}º`).join(', ').replace(/, (?=[^,]*$)/, ' y ');
				return pending === 0
					? null
					: `todas las materias de ${years} año ${label(required)} (faltan ${pending})`;
			}
			case 'allOthers': {
				const pending = subjects.filter(
					(s) => s.id !== subject.id && !meets(statusOf(s.id), required)
				).length;
				return pending === 0
					? null
					: `todas las materias de la carrera ${label(required)} (faltan ${pending})`;
			}
		}
	}

	function missing(subject: Subject, requirements: Requirement[], rules: Rule[] = []): string[] {
		const out = requirements
			.filter((r) => !meets(statusOf(r.subjectId), r.requiredStatus))
			.map((r) => `${prettyName(byId.get(r.subjectId)?.name ?? '?')} ${label(r.requiredStatus)}`);
		for (const rule of rules) {
			const msg = checkRule(rule, subject, requirements);
			if (msg) out.push(msg);
		}
		return out;
	}

	type Blocked = { action: 'cursar' | 'aprobar'; items: string[]; transitionNote?: string };

	function blockedBy(subject: Subject): Blocked | null {
		const status = statusOf(subject.id);
		const flex = transition.get(subject.id);
		const enroll = flex?.requiredToEnroll ?? subject.requiredToEnroll;
		const enrollRules = flex?.requiredToEnroll ? flex.enrollRules : subject.enrollRules;
		const approve = flex?.requiredToApprove ?? subject.requiredToApprove;
		const approveRules = flex?.requiredToApprove ? flex.approveRules : subject.approveRules;
		const flexApplies = (part: 'enroll' | 'approve') =>
			part === 'enroll' ? !!flex?.requiredToEnroll : !!flex?.requiredToApprove;
		const note = (part: 'enroll' | 'approve') =>
			flex && flexApplies(part)
				? `Correlatividad flexibilizada por la transición al Plan 2026 (vigente hasta ${flex.until}).${flex.note ? ' ' + flex.note : ''}`
				: undefined;

		if (status === 'normal') {
			const items = missing(subject, enroll, enrollRules);
			if (items.length) return { action: 'cursar', items, transitionNote: note('enroll') };
		}
		if (status === 'regular') {
			const items = missing(subject, approve, approveRules);
			if (items.length) return { action: 'aprobar', items, transitionNote: note('approve') };
		}
		return null;
	}

	// Materia inhabilitada que el usuario tocó: se muestra qué le falta.
	let blockedModal = $state<{ name: string } & Blocked | null>(null);

	// Dentro de un iframe con altura automática (WordPress), un modal centrado quedaría
	// lejos de lo que el usuario está mirando: se lo ubica a la altura del botón tocado.
	const embedded = typeof window !== 'undefined' && window.self !== window.top;
	let anchorY = $state<number | null>(null);
	let panelHeight = $state(0);
	const panelTop = $derived(
		anchorY === null
			? null
			: Math.max(16, Math.min(anchorY - panelHeight / 2, window.innerHeight - panelHeight - 16))
	);

	function anchorTo(e: Event) {
		if (!embedded) return (anchorY = null);
		const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
		anchorY = rect.top + rect.height / 2;
	}

	function onCardClick(e: Event, subject: Subject, plan: PlanName) {
		anchorTo(e);
		const blocked = blockedBy(subject);
		if (blocked) {
			blockedModal = { name: prettyName(displayName(subject, plan)), ...blocked };
		} else {
			toggleStatus(subject.id);
		}
	}

	// ───────── Vista ─────────

	const yearLabel = ['', 'Primer', 'Segundo', 'Tercer', 'Cuarto', 'Quinto'];

	function displayName(subject: Subject, plan: PlanName) {
		if (plan === 2007) return subject.oldName ?? subject.name;
		return subject.name;
	}

	async function exportAsImage() {
		const node = document.getElementById('print-area');
		if (!node) return;

		document.body.classList.add('export-mode');
		await tick();

		try {
			const dataUrl = await htmlToImage.toPng(node, {
				cacheBust: true,
				backgroundColor: '#ffffff',
				width: 1920,
				quality: 1,
				pixelRatio: 2
			});
			const link = document.createElement('a');
			link.download = 'Correlativas-Arquitectura-FAUD.png';
			link.href = dataUrl;
			link.click();
		} catch (err) {
			console.error('Error exporting image:', err);
		} finally {
			document.body.classList.remove('export-mode');
			document.documentElement.scrollLeft = 0;
		}
	}

	const open = (url: string) => window.open(url, '_blank');
</script>

{#snippet card(subject: Subject, plan: PlanName)}
	{@const disabled = blockedBy(subject) !== null}
	{@const status = statusOf(subject.id)}
	{@const noEquivalent = plan === 2007 && !subject.oldName}
	<button
		onclick={(e) => onCardClick(e, subject, plan)}
		aria-disabled={disabled}
		class="w-full h-full font-bold p-2 rounded text-gray-700 text-xs border-2 text-left hyphens-auto break-words hover:opacity-75 shadow-lg shadow-black/20 flex flex-col gap-1"
		class:bg-red-200={disabled}
		class:border-red-500={disabled}
		class:bg-green-200={!disabled && status === 'approved'}
		class:border-green-500={!disabled && status === 'approved'}
		class:bg-yellow-200={!disabled && status === 'regular'}
		class:border-yellow-500={!disabled && status === 'regular'}
		class:bg-blue-200={!disabled && status === 'normal'}
		class:border-blue-500={!disabled && status === 'normal'}
	>
		<span>{displayName(subject, plan)}</span>
		{#if noEquivalent}
			<span class="block text-[10px] font-normal italic text-gray-600">
				Sin equivalente directo en el Plan 2007
			</span>
		{/if}
		{#if subject.flexible}
			<span class="block text-[10px] font-normal text-gray-600">Se cursa en 4º ó 5º año</span>
		{/if}
	</button>
{/snippet}

<main
	id="print-area"
	class="bg-white w-full flex flex-col items-center pb-8"
	class:min-h-dvh={!embedded}
>
	<div class="w-full flex items-center justify-center h-fit bg-[#224567] mb-4 p-4">
		<img src="logo-simulador-correlativas.png" alt="Logo FAUD" class="w-auto max-h-10 md:h-10" />
	</div>

	<div class="flex flex-col items-center mb-4 md:mb-8 mt-4 px-4 text-gray-700">
		<h1 class="text-xl md:text-3xl font-bold mb-2">
			Simulador de Correlatividades para Arquitectura - FAUD
		</h1>
		<p class="text-sm md:text-base text-gray-700">
			Simulá tu situación académica en el <b>Plan de Estudios 2026</b> y despejá todas las dudas!<br
			/>
			Cambiá el estado de las materias <b>haciendo click</b> en ellas. Con el botón
			<b>"Plan"</b> de cada año podés ver la materia equivalente del Plan 2007.<br />
			Podés completar cada año automáticamente con el botón <b>"Aprobar Año"</b>.<br />
			Si una materia está <b>en rojo</b>, tocala para ver qué te falta para cursarla o aprobarla.
		</p>
	</div>

	<div class="flex flex-col items-center justify-center md:justify-between gap-4 mb-2 md:mb-4">
		<div class="flex flex-wrap items-center justify-center gap-2 md:gap-4">
			<button
				onclick={() => open(LINKS.equivalencias)}
				class="print-hide whitespace-nowrap text-sm px-4 py-2 text-white bg-[#224567] rounded hover:opacity-75"
			>
				⚖️ <span class="hidden lg:inline">Equivalencias</span>
			</button>
			<button
				onclick={() => open(LINKS.correlatividades)}
				class="print-hide whitespace-nowrap text-sm px-4 py-2 text-white bg-[#224567] rounded hover:opacity-75"
			>
				🔗 <span class="hidden lg:inline">Correlatividades</span>
			</button>
			<button
				onclick={() => open(LINKS.plan)}
				class="print-hide whitespace-nowrap text-sm px-4 py-2 text-white bg-[#224567] rounded hover:opacity-75"
			>
				🔎 <span class="hidden lg:inline">Plan 2026</span>
			</button>
			<button
				onclick={(e) => {
					anchorTo(e);
					modalVisible = true;
				}}
				class="print-hide whitespace-nowrap text-sm px-4 py-2 text-white bg-[#224567] rounded hover:opacity-75"
			>
				ℹ️ <span class="hidden lg:inline">Normas</span>
			</button>
			<button
				onclick={reset}
				class="print-hide whitespace-nowrap text-sm px-4 py-2 text-white bg-[#224567] rounded hover:opacity-75"
			>
				🔄 <span class="hidden lg:inline">Reiniciar</span>
			</button>
			<button
				onclick={exportAsImage}
				class="print-hide whitespace-nowrap text-sm px-4 py-2 text-white bg-[#224567] rounded hover:opacity-75"
			>
				🖨️ <span class="hidden lg:inline">Exportar</span>
			</button>
			<button
				onclick={() => open(LINKS.feedback)}
				class="print-hide whitespace-nowrap text-sm px-4 py-2 text-white bg-[#224567] rounded hover:opacity-75"
			>
				💬 <span class="hidden lg:inline">Feedback!</span>
			</button>
		</div>

		<div class="flex flex-wrap justify-center gap-2 md:gap-4 items-center text-xs font-semibold">
			<div class="flex items-center gap-2">
				<div class="w-3 h-3 md:w-5 md:h-5 bg-blue-200 border-2 border-blue-500"></div>
				<span class="text-gray-700">Habilitada</span>
			</div>
			<div class="flex items-center gap-2">
				<div class="w-3 h-3 md:w-5 md:h-5 bg-red-200 border-2 border-red-500"></div>
				<span class="text-gray-700">Inhabilitada</span>
			</div>
			<div class="flex items-center gap-2">
				<div class="w-3 h-3 md:w-5 md:h-5 bg-yellow-200 border-2 border-yellow-500"></div>
				<span class="text-gray-700">Regular</span>
			</div>
			<div class="flex items-center gap-2">
				<div class="w-3 h-3 md:w-5 md:h-5 bg-green-200 border-2 border-green-500"></div>
				<span class="text-gray-700">Aprobada</span>
			</div>
		</div>
	</div>

	<div
		id="years-grid"
		class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5 gap-4 w-full max-w-full px-2 overflow-x-hidden"
	>
		{#each YEARS as year (year)}
			{@const list = subjects.filter((s) => s.year === year)}
			{@const sem1 = list.filter((s) => s.semester === 1)}
			{@const sem2 = list.filter((s) => s.semester === 2)}
			{@const anuales = list.filter((s) => !s.semester)}
			{@const yearPlan = plans.value[year] ?? 2026}
			<section class="flex flex-col gap-3 bg-gray-400/20 pb-4">
				<h2 class="font-bold py-2 text-white bg-[#224567] text-center text-lg">
					{year}º Año
				</h2>
				<div class="flex items-center justify-between gap-2 px-3">
					<button
						onclick={() => togglePlan(year)}
						class="px-3 py-1 rounded text-sm border-2 hover:opacity-75 font-bold shadow-lg shadow-black/20"
						class:text-purple-700={yearPlan === 2007}
						class:bg-purple-50={yearPlan === 2007}
						class:border-purple-500={yearPlan === 2007}
						class:bg-blue-50={yearPlan === 2026}
						class:border-blue-500={yearPlan === 2026}
						class:text-blue-700={yearPlan === 2026}
					>
						Plan {yearPlan}
					</button>
					<button
						class="border-2 border-green-600 rounded text-emerald-800 px-2 py-1 text-sm font-semibold hover:bg-green-50 shadow-lg shadow-black/20 whitespace-nowrap"
						onclick={() => approveYear(year)}
						aria-label="Aprobar {yearLabel[year]} año"
					>
						✅ Aprobar Año
					</button>
				</div>

				<div class="grid grid-cols-2 gap-2 px-3">
					<h3 class="text-[11px] font-semibold text-gray-500 uppercase tracking-wider text-center">
						1er Semestre
					</h3>
					<h3 class="text-[11px] font-semibold text-gray-500 uppercase tracking-wider text-center">
						2do Semestre
					</h3>
					<div class="flex flex-col gap-2">
						{#each sem1 as subject (subject.id)}
							{@render card(subject, yearPlan)}
						{/each}
					</div>
					<div class="flex flex-col gap-2">
						{#each sem2 as subject (subject.id)}
							{@render card(subject, yearPlan)}
						{/each}
					</div>
				</div>

				{#if anuales.length > 0}
					<div class="flex flex-col gap-2 px-3">
						<h3
							class="text-[11px] font-semibold text-gray-500 uppercase tracking-wider text-center"
						>
							Anual
						</h3>
						{#each anuales as subject (subject.id)}
							{@render card(subject, yearPlan)}
						{/each}
					</div>
				{/if}
			</section>
		{/each}
	</div>

	<a
		href="https://www.eco-sistema.net"
		target="_blank"
		class="mt-4 text-sm text-gray-600 hover:text-green-700 hover:underline transition-all"
		>Eco Sistema 🌱</a
	>
</main>

{#if modalVisible}
	<div
		class="fixed inset-0 z-50 bg-black/50 flex justify-center"
		class:items-center={panelTop === null}
		class:items-start={panelTop !== null}
		role="dialog"
		aria-modal="true"
		aria-labelledby="modal-title"
		onclick={() => (modalVisible = false)}
		onkeydown={(e: KeyboardEvent) => {
			if (e.key === 'Escape') {
				e.preventDefault();
				modalVisible = false;
			}
		}}
		tabindex="0"
	>
		<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
		<div
			role="document"
			bind:offsetHeight={panelHeight}
			style:margin-top={panelTop === null ? null : `${panelTop}px`}
			class="bg-white p-6 rounded-lg shadow-lg max-w-lg w-[90%] max-h-[90dvh] overflow-y-auto text-gray-600 text-start"
			onclick={(e) => e.stopPropagation()}
			onkeydown={(e: KeyboardEvent) => e.stopPropagation()}
		>
			<h2 id="modal-title" class="font-bold text-center text-lg mb-2">
				Condiciones de acceso y correlatividades
			</h2>
			<ul class="list-disc pl-5 space-y-2 text-start text-sm">
				<li>
					Se pueden cursar <strong>hasta 5 asignaturas en simultáneo por cuatrimestre</strong>. Si
					se cursan materias de 4º y 5º año, el límite sube a <strong>6</strong>.
				</li>
				<li>
					<strong>Primer año:</strong> haber cumplido con las condiciones de ingreso. Para el resto
					de los niveles y ciclos <strong>no hay condiciones de acceso</strong>: sólo rigen las
					correlatividades entre materias.
				</li>
				<li>
					<strong>Trabajo Final de Carrera Orientado:</strong> para cursarlo se requieren sus
					correlativas y dos materias regulares de 4º año; para aprobarlo, todas las materias de la
					carrera aprobadas.
				</li>
				<li>
					<strong>Optativas Orientadas I y II</strong>, <strong>PPS</strong> y
					<strong>Topografía Aplicada</strong> se pueden cursar en 4º ó 5º año, en el 1º ó 2º
					semestre.
				</li>
				<li>
					<strong>Transición:</strong> el Plan 2026 se implementa en 2027 (1º y 2º año) y en 2028
					(3º a 5º año). En 2027–2029 rigen correlatividades flexibilizadas para algunas materias
					(ver el documento de Correlatividades).
					{#if transitionUntil}
						<strong>El simulador ya las aplica</strong> y vuelve solo al régimen definitivo cuando
						vencen (2º año: fin de 2028; 3º y 5º año: fin de 2029).
					{:else}
						Ese período ya terminó: el simulador usa el régimen definitivo.
					{/if}
					Los estudiantes del Plan 2007 migran al nuevo plan según la tabla de Equivalencias.
				</li>
			</ul>
			<p class="text-xs mt-3">(R) = regular · (A) = aprobada</p>
			<div class="mt-4 flex justify-end">
				<button
					onclick={() => (modalVisible = false)}
					class="px-4 py-2 bg-[#224567] text-white rounded hover:opacity-75"
				>
					Cerrar
				</button>
			</div>
		</div>
	</div>
{/if}

{#if blockedModal}
	<div
		class="fixed inset-0 z-50 bg-black/50 flex justify-center"
		class:items-center={panelTop === null}
		class:items-start={panelTop !== null}
		role="dialog"
		aria-modal="true"
		aria-labelledby="blocked-title"
		onclick={() => (blockedModal = null)}
		onkeydown={(e: KeyboardEvent) => {
			if (e.key === 'Escape') {
				e.preventDefault();
				blockedModal = null;
			}
		}}
		tabindex="0"
	>
		<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
		<div
			role="document"
			bind:offsetHeight={panelHeight}
			style:margin-top={panelTop === null ? null : `${panelTop}px`}
			class="bg-white p-6 rounded-lg shadow-lg max-w-md w-[90%] max-h-[90dvh] overflow-y-auto text-gray-600 text-start"
			onclick={(e) => e.stopPropagation()}
			onkeydown={(e: KeyboardEvent) => e.stopPropagation()}
		>
			<h2 id="blocked-title" class="font-bold text-center text-lg mb-1 text-red-800">
				Todavía no podés {blockedModal.action} esta materia
			</h2>
			<p class="text-center text-sm font-semibold mb-3">{blockedModal.name}</p>
			<p class="text-sm mb-2">Para {blockedModal.action}la necesitás:</p>
			<ul class="list-disc pl-5 space-y-1 text-start text-sm">
				{#each blockedModal.items as item (item)}
					<li>{item}</li>
				{/each}
			</ul>
			{#if blockedModal.transitionNote}
				<p class="text-xs mt-3 p-2 rounded bg-purple-50 border border-purple-300 text-purple-800">
					{blockedModal.transitionNote}
				</p>
			{/if}
			<p class="text-xs mt-3">(R) = regular · (A) = aprobada</p>
			<div class="mt-4 flex justify-end">
				<button
					onclick={() => (blockedModal = null)}
					class="px-4 py-2 bg-[#224567] text-white rounded hover:opacity-75"
				>
					Entendido
				</button>
			</div>
		</div>
	</div>
{/if}
