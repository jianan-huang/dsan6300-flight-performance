document.addEventListener('DOMContentLoaded', async () => {
  const select = document.getElementById('question-select');
  const search = document.getElementById('result-search');
  const title = document.getElementById('result-title');
  const count = document.getElementById('result-count');
  const table = document.getElementById('results-table');
  if (!select || !table) return;
  try {
    const response = await fetch('assets/results.json');
    if (!response.ok) throw new Error('Missing results');
    const data = await response.json();
    const requested = new URLSearchParams(window.location.search).get('question');
    if (Object.hasOwn(data, requested)) select.value = requested;
    const labels = {
      airline_name: 'Airline', airport_name: 'Airport', airport_code: 'Airport code',
      max_departure_delay_minutes: 'Maximum delay (min)', max_early_departure_minutes: 'Maximum early departure (min)',
      weekday_name: 'Weekday', flights_performed: 'Performed flights', weekday_rank: 'Rank',
      avg_departure_delay_minutes: 'Average departure delay (min)', has_cancelled_flights: 'Cancelled flights present?',
      cancelled_flights: 'Cancelled flights', most_frequent_reason: 'Most frequent reason', cancellation_count: 'Cancellations for this reason',
      flight_date: 'Flight date', daily_flights: 'Scheduled flights', three_day_avg_flights: 'Trailing 3-day average', days_in_window: 'Days in window'
    };
    function render() {
      const item = data[select.value];
      const term = search.value.trim().toLocaleLowerCase();
      const filtered = item.rows.filter(row => item.columns.some(column => String(row[column] ?? '').toLocaleLowerCase().includes(term)));
      title.textContent = 'Q' + select.value + ' · ' + item.title;
      count.textContent = filtered.length.toLocaleString() + ' of ' + item.rows.length.toLocaleString() + ' result rows';
      table.setAttribute('aria-label', title.textContent);
      const head = document.createElement('tr');
      for (const column of item.columns) {
        const th = document.createElement('th'); th.scope = 'col'; th.textContent = labels[column] || column; head.appendChild(th);
      }
      table.tHead.replaceChildren(head);
      const fragment = document.createDocumentFragment();
      for (const row of filtered) {
        const tr = document.createElement('tr');
        for (const column of item.columns) {
          const td = document.createElement('td'); td.textContent = row[column] ?? ''; tr.appendChild(td);
        }
        fragment.appendChild(tr);
      }
      if (!filtered.length) {
        const tr = document.createElement('tr'); const td = document.createElement('td');
        td.colSpan = item.columns.length; td.textContent = 'No matching rows. Try another search.'; tr.appendChild(td); fragment.appendChild(tr);
      }
      table.tBodies[0].replaceChildren(fragment);
    }
    select.addEventListener('change', () => {
      search.value = '';
      const url = new URL(window.location.href); url.searchParams.set('question', select.value);
      window.history.replaceState({}, '', url);
      render();
    });
    search.addEventListener('input', render);
    render();
  } catch (error) {
    title.textContent = 'Results could not be loaded';
    count.textContent = 'Refresh the page to try again. The story page contains the main findings and charts.';
  }
});
