import React from "react";

interface Subtopic {
  dataKey: string;
  displayText: string;
}

interface CardProps {
  subtopics: Subtopic[];
  data: Record<string, number> | null;
  loading: boolean;
  cardColors: string[];
}

const CardProps: React.FC<CardProps> = ({
  subtopics,
  data,
  loading,
  cardColors
}) => {
  const getValue = (dataKey: string): number => {
    if (!data) return 0;
    return data[dataKey] ?? 0;
  };

  const getCardColor = (dataKey: string, index: number): string => {
    if (!data) return cardColors[index] || "#4CAF50";

    // For all department view
    if (dataKey.includes("all_")) {
      if (dataKey.includes("_actual_total")) {
        const actual = getValue(dataKey);
        const plannedKey = dataKey.replace("actual", "plan");
        const planned = getValue(plannedKey);

        if (actual === planned) return "#12c53b"; // Green
        if (actual > planned) return "#948dffff"; // Purple
        if (planned > 0 && actual / planned >= 0.95) return "#e6e603"; // Yellow
        return "#ee583e"; // Red
      }
      return cardColors[index] || "#4CAF50";
    }

    // CTQ/PDI operator availability logic
    if ((dataKey.includes("ctq_") || dataKey.includes("pdi_")) && 
        (dataKey.includes("l1") || dataKey.includes("l2") || 
        dataKey.includes("l3") || dataKey.includes("l4"))) {
      const available = getValue(dataKey);
      const plannedKey = dataKey.replace("actual", "plan");
      const planned = getValue(plannedKey);

      if (available === planned) return "#12c53b"; // Green - exact match
      if (available > planned) return "#948dffff"; // Purple - over target
      if (planned > 0 && available / planned >= 0.95) return "#e6e603"; // Yellow - close to target
      return "#ee583e"; // Red - under target
    }

    // Total comparisons
    if (dataKey.includes("_actual_total")) {
      const actual = getValue(dataKey);
      const plannedKey = dataKey.replace("actual", "plan");
      const planned = getValue(plannedKey);

      if (actual === planned) return "#12c53b"; // Green
      if (actual > planned) return "#948dffff"; // Purple
      if (planned > 0 && actual / planned >= 0.95) return "#e6e603"; // Yellow
      return "#ee583e"; // Red
    }

    // Default color from cardColors array
    return cardColors[index] || "#4CAF50";
  };

  if (loading) {
    return (
      <div className="w-full mx-auto">
        <div className="grid grid-cols-6 gap-4">
          {subtopics.map((subtopic, index) => (
            <div
              key={subtopic.dataKey}
              className="w-25 h-25 aspect-[4/3] rounded-lg shadow-md flex flex-col justify-center items-center text-white p-2"
              style={{ backgroundColor: cardColors[index] || "#4CAF50" }}
            >
              <div className="animate-pulse flex flex-col items-center">
                <div className="h-6 w-16 bg-gray-300 rounded mb-2"></div>
                <div className="h-4 w-20 bg-gray-300 rounded"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="w-full mx-auto">
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-center text-gray-500">
            No data available. Please select all required filters.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full mx-auto">
      <div className="grid grid-cols-6 gap-4">
        {subtopics.map((subtopic, index) => {
          const value = getValue(subtopic.dataKey);
          const backgroundColor = getCardColor(subtopic.dataKey, index);

          return (
            <div
              key={subtopic.dataKey}
              className="w-25 h-25 aspect-[4/3] rounded-lg shadow-md flex flex-col justify-center items-center text-white p-2 transition-all duration-200 hover:shadow-lg"
              style={{ backgroundColor }}
            >
              <span className="text-2xl md:text-3xl font-bold">
                {value.toLocaleString()}
              </span>
              <span className="text-xs sm:text-sm mt-1 text-center leading-tight">
                {subtopic.displayText}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CardProps;