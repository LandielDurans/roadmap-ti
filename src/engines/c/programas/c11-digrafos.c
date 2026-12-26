%:include <stdio.h>

int main(void) <%
  int v<:3:> = <%4, 5, 6%>;
  printf("%d %s\n", v<:2:>, u8"ação");
  return 0;
%>
