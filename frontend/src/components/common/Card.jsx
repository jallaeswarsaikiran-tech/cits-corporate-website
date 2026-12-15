export default function Card({ children, hover = true, className = '', ...props }) {
  return (
    <article className={`card ${hover ? 'card-hover' : ''} ${className}`.trim()} {...props}>
      {children}
    </article>
  );
}

export function CardBody({ children, className = '' }) {
  return <div className={`card-body ${className}`.trim()}>{children}</div>;
}

export function CardFooter({ children, className = '' }) {
  return <div className={`card-footer ${className}`.trim()}>{children}</div>;
}
