using System;
using EduBot.Api.Modules.Identity.Entities;
using Microsoft.AspNetCore.Identity;

namespace EduBot.Api.Modules.Identity.Services;

public static class IdentitySeeder
{
    public static async Task SeedRolesAsync(RoleManager<IdentityRole<Guid>> roleManager)
    {
        string[] roles = ["Admin", "Operator", "Student"];

        foreach (var role in roles)
        {
            var roleExist = await roleManager.RoleExistsAsync(role);

            if (!roleExist)
            {
                await roleManager.CreateAsync(new IdentityRole<Guid>(role));
            }
        }
    }

    public static async Task SeedAdminAsync(UserManager<ApplicationUser> userManager)
    {
        var isAdminExist = await userManager.FindByEmailAsync("admin@edubot.com");
        if (isAdminExist == null)
        {
            var adminUser = new ApplicationUser
            {
                Email = "admin@edubot.com",
                UserName = "admin@edubot.com",
                EmailConfirmed = true,
            };

            var result = await userManager.CreateAsync(adminUser, "@Edubot123");

            if (result.Succeeded)
                await userManager.AddToRoleAsync(adminUser, "Admin");
        }
    }

    public static async Task SeedOperatorAsync(UserManager<ApplicationUser> userManager)
    {
        var isOperatorExist = await userManager.FindByEmailAsync("operator@edubot.com");
        if (isOperatorExist is null)
        {
            var operatorUser = new ApplicationUser
            {
                Email = "operator@edubot.com",
                UserName = "operator@edubot.com",
                EmailConfirmed = true,
            };

            var result = await userManager.CreateAsync(operatorUser, "@Edubot123");

            if (result.Succeeded)
                await userManager.AddToRoleAsync(operatorUser, "Operator");
        }
    }
}
