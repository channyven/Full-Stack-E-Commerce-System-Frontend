export const isDisplayableImage = (url) =>
  typeof url === 'string' && (/^https?:\/\//i.test(url) || url.startsWith('/storage/') || url.startsWith('data:'))
