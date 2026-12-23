package com.skilllink.backend.auth;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;

class ClientIpResolverTest {

    @Test
    void ignoraForwardedPorDefecto() {
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.setRemoteAddr("10.0.0.5");
        request.addHeader("X-Forwarded-For", "1.2.3.4, 5.6.7.8");

        ClientIpResolver resolver = new ClientIpResolver(false);

        assertEquals("10.0.0.5", resolver.resolver(request));
    }

    @Test
    void usaPrimeraIpDeForwardedSiSeConfiaEnElProxy() {
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.setRemoteAddr("10.0.0.5");
        request.addHeader("X-Forwarded-For", "1.2.3.4, 5.6.7.8");

        ClientIpResolver resolver = new ClientIpResolver(true);

        assertEquals("1.2.3.4", resolver.resolver(request));
    }

    @Test
    void caeARemoteAddrSiForwardedEstaVacio() {
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.setRemoteAddr("10.0.0.5");
        request.addHeader("X-Forwarded-For", "   ");

        ClientIpResolver resolver = new ClientIpResolver(true);

        assertEquals("10.0.0.5", resolver.resolver(request));
    }
}
