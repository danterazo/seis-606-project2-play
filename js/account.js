/* pier pressure: account chrome, separate from gameplay. */
(() => {
	const PP = window.PP,
		api = PP.API;
	const byId = (id) => document.getElementById(id);
	const status = byId('account-status');
	let busy = false;

	function message(text) {
		status.textContent = text;
	}
	function queueStatus() {
		if (api.status === 'session-changed') {
			message(
				'GitHub account changed. Refresh this page before continuing. Pending scores stay with the original account.',
			);
			return;
		}
		try {
			const queue = api.readQueue(),
				rejected = queue.filter((item) => item.rejected).length;
			message(
				(api.accountId
					? 'GitHub account connected. '
					: 'Guest: progress stays on this device. ') +
					(queue.length
						? `${queue.length - rejected} result(s) not sent. ${rejected} rejected result(s). `
						: '') +
					(rejected
						? 'Rejected: ' + queue.find((item) => item.rejected).error + ' '
						: '') +
					(api.status === 'error'
						? 'Cloud save is not confirmed; use Sync to retry.'
						: '') +
					(!api.authAvailable
						? ' GitHub sign-in is available after Supabase is configured, not in this local preview.'
						: ''),
			);
		} catch (error) {
			message('Local result queue could not be read: ' + error.message);
		}
	}
	function applyAccountUi() {
		const signedIn = !!api.accountId;
		byId('account-login').hidden = signedIn || !api.authAvailable;
		byId('account-logout').hidden = !signedIn;
		byId('cloud-details').hidden = !signedIn;
		byId('account-sync').hidden = !signedIn;
	}
	api.onChange = () => {
		applyAccountUi();
		queueStatus();
	};

	function showProgress() {
		const list = byId('personal-results');
		list.replaceChildren();
		for (const world of PP.WORLDS.filter((world) => !world.pending)) {
			for (const level of world.levels) {
				const progress = PP.G.save.levels[level.id];
				if (!progress || !progress.cleared) continue;
				const item = document.createElement('li');
				item.textContent = `${world.name} / ${level.name}: ${progress.best} points${progress.star ? ' - clean-clear star earned' : ''}`;
				list.append(item);
			}
		}
		if (!list.children.length) {
			const item = document.createElement('li');
			item.textContent = 'No completed levels yet.';
			list.append(item);
		}
	}

	async function sync() {
		if (busy || !api.accountId || !api.ready) return;
		busy = true;
		byId('account-sync').disabled = true;
		message('Syncing your account...');
		try {
			await api.flushPending();
			api.mergeResults(await api.myResults());
			byId('nickname').value = (await api.profile()).displayName;
			showProgress();
			queueStatus();
		} catch (error) {
			message('Cloud sync did not finish: ' + error.message);
		} finally {
			busy = false;
			byId('account-sync').disabled = false;
		}
	}

	byId('profile-form').addEventListener('submit', async (event) => {
		event.preventDefault();
		const button = byId('profile-save');
		button.disabled = true;
		try {
			const profile = await api.setProfile(byId('nickname').value);
			byId('nickname').value = profile.displayName;
			message('Public nickname saved. It will appear on the leaderboard.');
		} catch (error) {
			message('Nickname was not saved: ' + error.message);
		} finally {
			button.disabled = false;
		}
	});

	for (const world of PP.WORLDS.filter((world) => !world.pending)) {
		for (const level of world.levels) {
			const option = document.createElement('option');
			option.value = level.id;
			option.dataset.world = world.id;
			option.textContent = `${world.name} / ${level.name}`;
			byId('leaderboard-level').append(option);
		}
	}
	byId('leaderboard-form').addEventListener('submit', async (event) => {
		event.preventDefault();
		const button = byId('leaderboard-load'),
			select = byId('leaderboard-level');
		const levelId = select.value,
			worldId = select.selectedOptions[0].dataset.world;
		button.disabled = true;
		select.disabled = true;
		const rows = byId('leaderboard-results');
		rows.replaceChildren();
		message('Loading leaderboard...');
		try {
			const entries = await api.leaderboard(worldId, levelId);
			if (!Array.isArray(entries))
				throw new Error('Invalid leaderboard response.');
			for (const entry of entries) {
				const row = document.createElement('tr');
				for (const value of [
					entry.rank,
					entry.display_name,
					entry.score,
					entry.star_earned ? 'Earned' : '-',
				]) {
					const cell = document.createElement('td');
					cell.textContent = String(value);
					row.append(cell);
				}
				rows.append(row);
			}
			message(
				entries.length
					? 'Leaderboard loaded. Scores are player-reported; stars are permanent achievements.'
					: 'No scores yet for this level.',
			);
		} catch (error) {
			message('Leaderboard could not be loaded: ' + error.message);
		} finally {
			button.disabled = false;
			select.disabled = false;
		}
	});
	byId('account-sync').addEventListener('click', sync);
	byId('account-login').addEventListener('click', async () => {
		const button = byId('account-login');
		button.disabled = true;
		message('Opening GitHub sign-in...');
		try {
			await api.signIn();
		} catch (error) {
			message('GitHub sign-in could not start: ' + error.message);
			button.disabled = false;
		}
	});
	byId('account-logout').addEventListener('click', async () => {
		const button = byId('account-logout');
		button.disabled = true;
		try {
			await api.signOut();
		} catch (error) {
			message('GitHub sign-out did not finish: ' + error.message);
		} finally {
			button.disabled = false;
		}
	});
	addEventListener('online', sync);

	async function start() {
		try {
			await api.initialize();
			PP.G.save = PP.save.load();
			PP.G.skin = PP.G.save.skin || 'rook';
			const signedIn = !!api.accountId;
			applyAccountUi();
			queueStatus();
			if (signedIn) await sync();
		} catch (error) {
			api.accountId = null;
			PP.save.useAccount(null);
			api.ready = true;
			message(
				'GitHub sign-in could not be checked. Playing locally only: ' +
					error.message,
			);
		}
	}
	start();
})();
