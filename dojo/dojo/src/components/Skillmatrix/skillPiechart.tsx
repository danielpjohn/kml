import { useEffect, useRef } from "react";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

interface Props {
  level: number;
}

const SkillPieChart: React.FC<Props> = ({ level }) => {
  const chartRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!chartRef.current) return;
    const ctx = chartRef.current.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, 32, 32);

    const fillPercentage = level * 0.25;
    ctx.beginPath();
    ctx.arc(16, 16, 14, 0, Math.PI * 2);
    ctx.fillStyle = "#e0e0e0";
    ctx.fill();
    
    if (level > 0) {
      ctx.beginPath();
      ctx.moveTo(16, 16);
      ctx.arc(16, 16, 14, -Math.PI / 2, Math.PI * 2 * fillPercentage - Math.PI / 2);
      
      const colors = ["#FF5722", "#FF9800", "#FFC107", "#4CAF50" ];
      ctx.fillStyle = colors[level - 1] || colors[0];
      ctx.fill();
    }
    
    ctx.fillStyle = "#333";
    ctx.font = "bold 12px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(level.toString(), 16, 16);
  }, [level]);

  return (
    <div className="flex justify-start">
      <canvas 
        ref={chartRef} 
        width={32} 
        height={32} 
        className="block"
      />
    </div>
  );
};

export default SkillPieChart;