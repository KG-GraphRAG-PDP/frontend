const PREFIXES = `PREFIX rdf:  <http://www.w3.org/1999/02/22-rdf-syntax-ns#>
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
PREFIX owl:  <http://www.w3.org/2002/07/owl#>
PREFIX uu:   <https://example.org/uu/ontology#>
`

export const WORKBENCH_EXAMPLES = [
  {
    label: 'Jumlah triple',
    query: `SELECT (COUNT(*) AS ?jumlah) WHERE { ?s ?p ?o }`,
  },
  {
    label: 'Kelas ontologi uu:',
    query: `${PREFIXES}
SELECT DISTINCT ?kelas ?label WHERE {
  ?kelas a owl:Class ;
         rdfs:label ?label .
  FILTER(STRSTARTS(STR(?kelas), STR(uu:)))
}
ORDER BY ?label
LIMIT 50`,
  },
  {
    label: 'Daftar Pasal',
    query: `${PREFIXES}
SELECT ?pasal ?label WHERE {
  ?pasal rdfs:label ?label .
  FILTER(REGEX(STR(?pasal), "/pasal/[0-9]+$"))
}
LIMIT 100`,
  },
]

export const DEFAULT_WORKBENCH_QUERY = WORKBENCH_EXAMPLES[1].query
