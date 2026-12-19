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
  {
    label: 'Kewajiban saat kebocoran data (CQ1)',
    query: `${PREFIXES}
SELECT ?ketentuan ?tenggat ?bagian ?pengecualian ?sanksi WHERE {
  ?ketentuan uu:teks ?teks ;
             uu:imposes_obligation ?norma .
  ?norma uu:applies_to uu:PengendaliDataPribadi .
  FILTER(CONTAINS(LCASE(STR(?teks)), "kegagalan pelindungan data pribadi"))
  OPTIONAL { ?norma uu:tenggatJam ?tenggat }
  OPTIONAL {
    ?norma uu:expressed_in/uu:has_part* ?bagian .
    ?bagian uu:has_exception ?pengecualian .
  }
  OPTIONAL { ?norma uu:sanctioned_by ?sanksi }
}
ORDER BY ?ketentuan`,
  },
]

export const DEFAULT_WORKBENCH_QUERY = WORKBENCH_EXAMPLES[1].query
