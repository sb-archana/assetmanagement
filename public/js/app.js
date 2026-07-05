$(function () {
  $('table.datatable').DataTable({
    order: [],
  });

  $('#sidebarToggle').on('click', function () {
    $('#sidebar').toggleClass('open');
  });
});
