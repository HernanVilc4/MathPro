from rest_framework.pagination import PageNumberPagination


class Paginacion(PageNumberPagination):
    page_size = 25
    page_size_query_param = "tamano"
    page_query_param = "pagina"
    max_page_size = 500
