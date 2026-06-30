export const extractResource = (response) => response?.data?.data ?? response?.data ?? response

export const extractCollection = (response) => {
  const resource = extractResource(response)

  if (Array.isArray(resource?.data)) {
    return resource.data
  }

  if (Array.isArray(resource)) {
    return resource
  }

  return []
}

export const extractPagination = (response) => {
  const resource = extractResource(response)

  return {
    items: Array.isArray(resource?.data) ? resource.data : [],
    meta: resource?.meta ?? {},
    links: resource?.links ?? {},
  }
}
