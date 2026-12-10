import {
  imageFonts,
  monthImage,
  type ImageFont,
  type ImageText,
  type MonthImage,
  type MonthImageInput
} from '@/lib/month-image';

export type DrawInput = Omit<MonthImageInput, 'measure'>;

const useFont = (context: CanvasRenderingContext2D, font: ImageFont) => {
  context.font = font.css;
  if ('letterSpacing' in context)
    context.letterSpacing = `${font.letterSpacing}px`;
};

const paintText = (context: CanvasRenderingContext2D, run: ImageText) => {
  useFont(context, run.font);
  context.fillStyle = run.color;
  context.fillText(run.text, run.x, run.y);
};

const paintGrid = (context: CanvasRenderingContext2D, image: MonthImage) => {
  const { grid } = image;
  const outline = () => {
    context.beginPath();
    context.roundRect(grid.x, grid.y, grid.width, grid.height, grid.radius);
  };

  context.fillStyle = grid.surface;
  outline();
  context.fill();

  context.save();
  outline();
  context.clip();
  context.fillStyle = image.paper;
  const columnWidth = grid.width / 7;
  context.fillRect(
    grid.x + 5 * columnWidth,
    grid.y,
    2 * columnWidth,
    grid.headHeight
  );
  for (const cell of image.cells) {
    context.fillStyle = cell.background;
    context.fillRect(cell.x, cell.y, cell.width, cell.height);
  }
  context.restore();

  context.strokeStyle = grid.rule;
  context.lineWidth = grid.ruleWidth;
  context.beginPath();
  for (const x of grid.columnRules) {
    context.moveTo(x, grid.y);
    context.lineTo(x, grid.y + grid.height);
  }
  for (const y of grid.rowRules) {
    context.moveTo(grid.x, y);
    context.lineTo(grid.x + grid.width, y);
  }
  context.stroke();

  context.strokeStyle = grid.edge;
  context.beginPath();
  context.roundRect(
    grid.x + 0.5,
    grid.y + 0.5,
    grid.width - 1,
    grid.height - 1,
    grid.radius
  );
  context.stroke();
};

const paint = (context: CanvasRenderingContext2D, image: MonthImage) => {
  context.fillStyle = image.paper;
  context.fillRect(0, 0, image.width, image.height);
  paintText(context, image.title);
  paintText(context, image.year);
  paintText(context, image.stamp);
  context.fillStyle = image.mark.color;
  context.fillRect(
    image.mark.x,
    image.mark.y,
    image.mark.size,
    image.mark.size
  );
  paintGrid(context, image);
  for (const weekday of image.weekdays) paintText(context, weekday);
  for (const cell of image.cells) {
    paintText(context, cell.numeral);
    for (const line of cell.lines) paintText(context, line);
  }
};

const fontsLoaded = () =>
  Promise.all(
    Object.values(imageFonts).map((font) => document.fonts.load(font.css))
  );

export const drawMonthImage = async (input: DrawInput): Promise<Blob> => {
  await fontsLoaded();
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context) throw new Error('This browser cannot draw the Month Image');
  const measure = (text: string, font: ImageFont) => {
    useFont(context, font);
    return context.measureText(text).width;
  };
  const image = monthImage({ ...input, measure });
  canvas.width = image.width;
  canvas.height = image.height;
  paint(context, image);
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) =>
        blob
          ? resolve(blob)
          : reject(new Error('The Month Image could not be encoded')),
      'image/png'
    )
  );
};
