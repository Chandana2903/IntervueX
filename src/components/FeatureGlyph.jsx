function FeatureGlyph({ type }) {
  const glyphs = {
    spark: <path d="M12 3.5 13.8 8l4.7 1.4-4.7 1.4L12 15.5l-1.8-4.7L5.5 9.4 10.2 8 12 3.5Z" />,
    chat: <path d="M6 7.5A2.5 2.5 0 0 1 8.5 5H15a3 3 0 0 1 3 3v3.5A2.5 2.5 0 0 1 15.5 14H11l-3.5 2v-2H8.5A2.5 2.5 0 0 1 6 11.5v-4Z" />,
    code: <path d="m9 6-4 6 4 6M15 6l4 6-4 6M13 4l-2 16" />,
    chart: <path d="M5 17.5h14M7 15V9m5 6V6m5 9v-4M6 12.5l4-3 3 1.5 4-4" />,
    resume: <path d="M8 4.5h6l4 4v10A1.5 1.5 0 0 1 16.5 20h-9A1.5 1.5 0 0 1 6 18.5v-12A2 2 0 0 1 8 4.5Zm5 1.8V9h3.2" />,
    vision: <path d="M4 12s3-5 8-5 8 5 8 5-3 5-8 5-8-5-8-5Zm8-2.2a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4Z" />,
    mission: <path d="M12 4.5 14.6 9l5 .7-3.6 3.5.8 5-4.8-2.5-4.8 2.5.8-5L4.4 9.7l5-.7L12 4.5Z" />,
    heart: <path d="M12 18.5 6 13.1a4.2 4.2 0 1 1 6-5 4.2 4.2 0 1 1 6 5L12 18.5Z" />,
    theme: <path d="M12 3.5v2.2m0 12.6v2.2M5.6 5.6l1.6 1.6m9.2 9.2 1.6 1.6M3.5 12h2.2m12.6 0h2.2M5.6 18.4l1.6-1.6m9.2-9.2 1.6-1.6M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z" />,
  }

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {glyphs[type]}
    </svg>
  )
}

export default FeatureGlyph
