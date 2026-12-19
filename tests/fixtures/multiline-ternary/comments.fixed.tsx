export const view = (
  <div>
    {
      /* Loading state */
      // Wait for the response.
      loading
      ? "Loading"
      : "Ready"
    }
    {
      /* Inline */ ready
      ? "Yes"
      : "No"
    }
  </div>
);
