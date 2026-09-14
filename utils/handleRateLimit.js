'use strict';

const handleRateLimit = (z, response) => {
  if (response.status !== 429) {
    return;
  }

  const retryAfter = Number(response.data?.retry_after || 60);

  const minutes = Math.floor(retryAfter / 60);
  const seconds = retryAfter % 60;

  let waitTime;

  if (minutes > 0 && seconds > 0) {
    waitTime = `${minutes} minute${minutes !== 1 ? 's' : ''} ${seconds} seconds`;
  } else if (minutes > 0) {
    waitTime = `${minutes} minute${minutes !== 1 ? 's' : ''}`;
  } else {
    waitTime = `${seconds} seconds`;
  }

  throw new z.errors.HaltedError(
    `ProofHub rate limit reached. Please wait ${waitTime} before searching again.`
  );
};

module.exports = handleRateLimit;