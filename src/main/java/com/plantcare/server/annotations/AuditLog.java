package com.plantcare.server.annotations;

import java.lang.annotation.*;

@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
@Documented
public @interface AuditLog {

    String actionType();  // e.g., "CREATE", "UPDATE", "DELETE"

    String targetEntity(); // e.g., "User", "Plant", etc.

    String description() default ""; // Optional description of the action
}
