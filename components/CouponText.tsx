import { HighlightedText } from './HighlightedText'

/*
 * A coupon's own words, shared by the card and the coupon page.
 */

const PRICE_PATTERN = /(價格：\$\d+(?:~\$\d+)?)/g

/** "(2選1)", "{3選1}", "(副食3選1)" at the end of an item becomes a badge. */
const CHOICE_SUFFIX = /\s*[(（{｛]([^()（）{}｛｝]*?\d+選\d+)[)）}｝]\s*$/

export function Description({ text, keyword }: { text: string; keyword: string }) {
  const paragraphs = text.split('。').filter(Boolean)

  return (
    <>
      {paragraphs.map((paragraph, i) => (
        <span key={i}>
          {paragraph.split(PRICE_PATTERN).map((segment, j) =>
            // Odd indices are the captured price labels.
            j % 2 === 1 ? (
              <span key={j} className="price-highlight">
                {segment}
              </span>
            ) : (
              <HighlightedText key={j} text={segment} keyword={keyword} />
            )
          )}
          {i < paragraphs.length - 1 && (
            <>
              <br />
              <br />
            </>
          )}
        </span>
      ))}
    </>
  )
}

export function ItemList({ items, keyword }: { items: string[]; keyword: string }) {
  return (
    <ul className="item-list">
      {items.map((item, i) => {
        const choice = item.match(CHOICE_SUFFIX)
        const text = choice ? item.slice(0, choice.index) : item
        return (
          <li key={i}>
            <span className="item-text">
              <HighlightedText text={text} keyword={keyword} />
            </span>
            {choice && <span className="item-choice">{choice[1]}</span>}
          </li>
        )
      })}
    </ul>
  )
}
