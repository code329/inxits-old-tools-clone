function GradientSVG() {
  const idCSS = "hello";
  const gradientTransform = `rotate(90)`;
  return (
    <svg style={{ height: 0 }}>
      <defs>
        <linearGradient id={idCSS} gradientTransform={gradientTransform}>
          {/* <stop offset="-6.37%" stopColor="#E753AF" />
            <stop offset="108.54%" stopColor="#FC8F58" /> */}
          <stop offset="0%" stopColor="#37beb0" />
          <stop offset="90%" stopColor="#37beb0" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export default GradientSVG;
