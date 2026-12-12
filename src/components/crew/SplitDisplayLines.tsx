interface SplitLineConfig {
  readonly text: string;
  readonly accentWord?: string;
}

interface SplitDisplayLinesProps {
  lines: readonly SplitLineConfig[];
}

export function SplitDisplayLines({ lines }: SplitDisplayLinesProps) {
  return (
    <>
      {lines.map((line, lineIdx) => {
        const words = line.text.split(" ");
        return (
          <span
            key={`${line.text}-${lineIdx}`}
            className="crew-headline-line"
            aria-hidden="true"
          >
            {words.map((word, wIdx) => {
              const isAccent = line.accentWord
                ? word === line.accentWord
                : false;
              return (
                <span key={`${word}-${wIdx}`} className="crew-word-group">
                  <span
                    className={
                      isAccent
                        ? "crew-word-wrap crew-word-wrap--accent"
                        : "crew-word-wrap"
                    }
                  >
                    {Array.from(word).map((char, cIdx) => (
                      <span key={`${char}-${cIdx}`} className="crew-char-mask">
                        <span className="crew-char">{char}</span>
                      </span>
                    ))}
                  </span>
                  {wIdx < words.length - 1 ? (
                    <span className="crew-char-space">{"\u00A0"}</span>
                  ) : null}
                </span>
              );
            })}
          </span>
        );
      })}
    </>
  );
}
