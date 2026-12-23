/**
 * Liquid template generation helpers
 */

export function escapeForLiquid(str: string): string {
  return str.replace(/'/g, "\\'").replace(/"/g, '\\"').replace(/\n/g, '\\n');
}

export function liquidVariable(name: string, value: any): string {
  if (typeof value === 'string') {
    return `{% assign ${name} = '${escapeForLiquid(value)}' %}`;
  } else if (typeof value === 'number' || typeof value === 'boolean') {
    return `{% assign ${name} = ${value} %}`;
  } else if (Array.isArray(value)) {
    return `{% assign ${name} = '${escapeForLiquid(JSON.stringify(value))}' | parse_json %}`;
  } else if (typeof value === 'object' && value !== null) {
    return `{% assign ${name} = '${escapeForLiquid(JSON.stringify(value))}' | parse_json %}`;
  }
  return '';
}

export function liquidIf(condition: string, content: string, elseContent?: string): string {
  let result = `{% if ${condition} %}\n${content}\n`;
  if (elseContent) {
    result += `{% else %}\n${elseContent}\n`;
  }
  result += '{% endif %}';
  return result;
}

export function liquidFor(variable: string, collection: string, content: string): string {
  return `{% for ${variable} in ${collection} %}\n${content}\n{% endfor %}`;
}

export function liquidUnless(condition: string, content: string): string {
  return `{% unless ${condition} %}\n${content}\n{% endunless %}`;
}

export function liquidCapture(name: string, content: string): string {
  return `{% capture ${name} %}\n${content}\n{% endcapture %}`;
}

export function liquidComment(comment: string): string {
  return `{% comment %}\n${comment}\n{% endcomment %}`;
}
