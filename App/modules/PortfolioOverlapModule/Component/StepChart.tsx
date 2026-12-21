import React from 'react';

const StepChart = ({ value, max, cellCount = 100, color, className }: any) => {
  const percentage = (value / max) * 100;
  const filledCells = Math.round((percentage / 100) * cellCount);

  // const safeValue = Number(value) || 0;
  // const safeMax = Number(max) || 1;

  // // Avoid divide-by-zero
  // const percentage = Math.max(0, Math.min(100, (safeValue / safeMax) * 100));

  // // Solve negative filledCells
  // const filledCells = Math.round((percentage / 100) * cellCount);

  console.log(value, "value");
  console.log(filledCells, "filled Cells");

  return (
    <>
      <div style={{
        color: 'rgb(204, 204, 220)',
        fontSize: '14px',
      }}>
        {value}%
      </div>
      <div style={{ position: "relative", width: '40px', height: 'auto', margin: 'auto' }}>
        <div style={{ display: 'flex', flexWrap: "wrap", width: '40px', height: 'auto' }}>
          {[...Array(cellCount)]?.map((_, index) => (
            <div
              key={index}
              style={{
                width: '5px',
                height: '5px',
                marginRight: '2px',
                marginTop: '2px',
                borderRadius: '0px',
                backgroundColor: 'rgba(255,255,255,0.2)',
              }}
            />
          ))}
        </div>
        <div style={{ position: "absolute", zIndex: 1, bottom: 0, left: 0, display: 'flex', flexWrap: "wrap-reverse", width: '40px', height: 'auto' }}>
          {[...Array(filledCells)]?.map((_, index) => (
            <div
              key={index}
              className={className}
              style={{
                width: '5px',
                height: '5px',
                marginRight: '2px',
                marginTop: '2px',
                borderRadius: '0px',
                backgroundColor: color,
              }}
            />
          ))}
        </div>
      </div>
    </>
  );
};

export default StepChart;