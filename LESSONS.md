# Lessons

Facts about the platform learnt during this run, for future tasks.

- (harness) A single `{"step": s}` action in checks.json must satisfy
  0 < s <= 120; a larger simulation advance must be split over several step
  actions (the totals are what the probes see).